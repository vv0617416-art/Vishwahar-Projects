import hashlib
import hmac
import json
import uuid
from datetime import datetime, timezone

import httpx
from sqlalchemy.orm import Session

from app.models.webhook import Webhook
from app.models.webhook_delivery import WebhookDelivery


# ============================================================
# Generate Webhook Signature
# ============================================================

def generate_webhook_signature(
    payload: str,
    secret: str,
) -> str:
    return hmac.new(
        secret.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


# ============================================================
# Verify Webhook Signature
# ============================================================

def verify_webhook_signature(
    payload: str,
    signature: str,
    secret: str,
) -> bool:
    expected_signature = generate_webhook_signature(
        payload,
        secret,
    )

    return hmac.compare_digest(
        expected_signature,
        signature,
    )


# ============================================================
# Create Webhook Delivery
# ============================================================

def create_webhook_delivery(
    db: Session,
    webhook: Webhook,
    payload: dict,
):
    event_id = payload.get("event_id")

    # Generate event ID if not provided
    if not event_id:
        event_id = str(uuid.uuid4())

    # --------------------------------------------------------
    # Check for duplicate event
    # --------------------------------------------------------

    existing_delivery = (
        db.query(WebhookDelivery)
        .filter(
            WebhookDelivery.webhook_id == webhook.id,
            WebhookDelivery.event_id == event_id,
        )
        .first()
    )

    if existing_delivery:
        return existing_delivery, True

    # --------------------------------------------------------
    # Create new delivery
    # --------------------------------------------------------

    delivery = WebhookDelivery(
        webhook_id=webhook.id,
        event_id=event_id,
        status="PENDING",
        response_code=None,
        attempt_count=0,
        delivered_at=None,
    )

    db.add(delivery)
    db.commit()
    db.refresh(delivery)

    return delivery, False


# ============================================================
# Deliver Webhook
# ============================================================

async def deliver_webhook(
    db: Session,
    webhook: Webhook,
    delivery: WebhookDelivery,
    payload: dict,
):
    # --------------------------------------------------------
    # Convert payload to compact JSON
    # --------------------------------------------------------

    payload_string = json.dumps(
        payload,
        separators=(",", ":"),
    )

    # --------------------------------------------------------
    # Generate HMAC SHA256 signature
    # --------------------------------------------------------

    signature = generate_webhook_signature(
        payload_string,
        webhook.secret,
    )

    # --------------------------------------------------------
    # Webhook headers
    # --------------------------------------------------------

    headers = {
        "Content-Type": "application/json",
        "X-Webhook-Signature": signature,
        "X-Webhook-Event-ID": delivery.event_id,
    }

    # --------------------------------------------------------
    # Increase attempt count
    # --------------------------------------------------------

    delivery.attempt_count += 1

    try:
        # ----------------------------------------------------
        # Send webhook request
        # ----------------------------------------------------

        async with httpx.AsyncClient(
            timeout=15.0
        ) as client:

            response = await client.post(
                webhook.target_url,
                content=payload_string,
                headers=headers,
            )

        # ----------------------------------------------------
        # Store response code
        # ----------------------------------------------------

        delivery.response_code = response.status_code

        # ----------------------------------------------------
        # Successful delivery
        # ----------------------------------------------------

        if 200 <= response.status_code < 300:

            delivery.status = "DELIVERED"

            delivery.delivered_at = (
                datetime.now(timezone.utc)
                .replace(tzinfo=None)
            )

        # ----------------------------------------------------
        # Failed delivery
        # ----------------------------------------------------

        else:
            delivery.status = "FAILED"

    except httpx.RequestError:

        # ----------------------------------------------------
        # Request/network failure
        # ----------------------------------------------------

        delivery.status = "FAILED"
        delivery.response_code = None

    # --------------------------------------------------------
    # Save delivery status
    # --------------------------------------------------------

    db.commit()
    db.refresh(delivery)

    return delivery


# ============================================================
# Get Webhooks For Event
# ============================================================

def get_event_webhooks(
    db: Session,
    api_id: int,
    event_type: str,
):
    return (
        db.query(Webhook)
        .filter(
            Webhook.api_id == api_id,
            Webhook.event_type == event_type,
            Webhook.is_active == True,
        )
        .all()
    )
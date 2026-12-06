import logging
from datetime import datetime, timezone

import httpx

from app.core.config import settings
from app.db.database import SessionLocal
from app.models.webhook_delivery_log import WebhookDeliveryLog

logger = logging.getLogger(__name__)


async def send_po_status_webhook(
    po_id: int,
    po_number: str,
    status: str,
    approved_by: int | None = None,
) -> bool:
    webhook_url = settings.PO_STATUS_WEBHOOK_URL

    if not webhook_url:
        logger.info(
            "PO status webhook skipped: URL is not configured."
        )
        return False

    payload = {
        "event": "purchase_order.status_changed",
        "purchase_order_id": po_id,
        "po_number": po_number,
        "status": status,
        "approved_by": approved_by,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    http_status_code = None
    response_body = None
    error_message = None
    delivery_status = "FAILED"
    delivered_at = None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                webhook_url,
                json=payload,
            )

            http_status_code = response.status_code
            response_body = response.text[:4000]
            response.raise_for_status()

        delivery_status = "SUCCESS"
        delivered_at = datetime.now(timezone.utc)

        logger.info(
            "PO status webhook sent successfully for %s",
            po_number,
        )

    except Exception as exc:
        error_message = str(exc)[:4000]

        logger.exception(
            "Failed to send PO status webhook for %s",
            po_number,
        )

    # Save the delivery attempt independently of the PO transaction.
    db = SessionLocal()

    try:
        log_entry = WebhookDeliveryLog(
            purchase_order_id=po_id,
            event_type="purchase_order.status_changed",
            webhook_url=webhook_url,
            http_status_code=http_status_code,
            status=delivery_status,
            attempt_count=1,
            response_body=response_body,
            error_message=error_message,
            delivered_at=delivered_at,
        )

        db.add(log_entry)
        db.commit()

    except Exception:
        db.rollback()
        logger.exception(
            "Could not save webhook delivery log for PO %s",
            po_number,
        )

    finally:
        db.close()

    return delivery_status == "SUCCESS"
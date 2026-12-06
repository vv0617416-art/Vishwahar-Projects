from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import secrets

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.organization import Organization
from app.models.user import User
from app.models.webhook import Webhook
from app.models.webhook_delivery import WebhookDelivery
from app.schemas.webhook import (
    WebhookCreate,
    WebhookUpdate,
    WebhookResponse,
)
from app.services.webhook_service import deliver_webhook


router = APIRouter(
    prefix="/webhooks",
    tags=["Webhooks"],
)


# ============================================================
# Helper: Get Provider Organization
# ============================================================

def get_provider_organization(
    db: Session,
    current_user: User,
):
    organization = (
        db.query(Organization)
        .filter(
            Organization.owner_id == current_user.id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    return organization


# ============================================================
# Helper: Get Provider API
# ============================================================

def get_provider_api(
    api_id: int,
    db: Session,
    current_user: User,
):
    organization = get_provider_organization(
        db,
        current_user,
    )

    api = (
        db.query(API)
        .filter(
            API.id == api_id,
            API.organization_id == organization.id,
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    return api


# ============================================================
# Create Webhook
# ============================================================

@router.post(
    "/",
    response_model=WebhookResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_webhook(
    api_id: int,
    request: WebhookCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    webhook = Webhook(
        api_id=api.id,
        event_type=request.event_type,
        target_url=request.target_url,
        secret=secrets.token_urlsafe(32),
        is_active=True,
    )

    db.add(webhook)
    db.commit()
    db.refresh(webhook)

    return webhook


# ============================================================
# Get All Provider Webhooks
# ============================================================

@router.get(
    "/",
    response_model=list[WebhookResponse],
)
def get_all_provider_webhooks(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    organization = get_provider_organization(
        db,
        current_user,
    )

    return (
        db.query(Webhook)
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .filter(
            API.organization_id == organization.id
        )
        .order_by(
            Webhook.id.desc()
        )
        .all()
    )


# ============================================================
# Get Webhooks For Specific API
# ============================================================

@router.get(
    "/api/{api_id}",
    response_model=list[WebhookResponse],
)
def get_webhooks(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    return (
        db.query(Webhook)
        .filter(
            Webhook.api_id == api.id
        )
        .order_by(
            Webhook.id.desc()
        )
        .all()
    )


# ============================================================
# Get Single Webhook
# ============================================================

@router.get(
    "/{webhook_id}",
    response_model=WebhookResponse,
)
def get_webhook(
    webhook_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    webhook = (
        db.query(Webhook)
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .join(
            Organization,
            Organization.id == API.organization_id,
        )
        .filter(
            Webhook.id == webhook_id,
            Organization.owner_id == current_user.id,
        )
        .first()
    )

    if not webhook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found",
        )

    return webhook


# ============================================================
# Update Webhook
# ============================================================

@router.put(
    "/{webhook_id}",
    response_model=WebhookResponse,
)
def update_webhook(
    webhook_id: int,
    request: WebhookUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    webhook = (
        db.query(Webhook)
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .join(
            Organization,
            Organization.id == API.organization_id,
        )
        .filter(
            Webhook.id == webhook_id,
            Organization.owner_id == current_user.id,
        )
        .first()
    )

    if not webhook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found",
        )

    if request.event_type is not None:
        webhook.event_type = request.event_type

    if request.target_url is not None:
        webhook.target_url = request.target_url

    if request.is_active is not None:
        webhook.is_active = request.is_active

    db.commit()
    db.refresh(webhook)

    return webhook


# ============================================================
# Delete Webhook
# ============================================================

@router.delete(
    "/{webhook_id}",
)
def delete_webhook(
    webhook_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    webhook = (
        db.query(Webhook)
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .join(
            Organization,
            Organization.id == API.organization_id,
        )
        .filter(
            Webhook.id == webhook_id,
            Organization.owner_id == current_user.id,
        )
        .first()
    )

    if not webhook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found",
        )

    db.delete(webhook)
    db.commit()

    return {
        "message": "Webhook deleted successfully"
    }


# ============================================================
# Get Webhook Delivery History
# ============================================================

@router.get(
    "/{webhook_id}/deliveries",
)
def get_webhook_deliveries(
    webhook_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    webhook = (
        db.query(Webhook)
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .join(
            Organization,
            Organization.id == API.organization_id,
        )
        .filter(
            Webhook.id == webhook_id,
            Organization.owner_id == current_user.id,
        )
        .first()
    )

    if not webhook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found",
        )

    return (
        db.query(WebhookDelivery)
        .filter(
            WebhookDelivery.webhook_id
            == webhook.id
        )
        .order_by(
            WebhookDelivery.id.desc()
        )
        .all()
    )


# ============================================================
# Retry Webhook Delivery
# ============================================================

@router.post(
    "/deliveries/{delivery_id}/retry",
)
async def retry_webhook_delivery(
    delivery_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    delivery = (
        db.query(WebhookDelivery)
        .join(
            Webhook,
            Webhook.id == WebhookDelivery.webhook_id,
        )
        .join(
            API,
            API.id == Webhook.api_id,
        )
        .join(
            Organization,
            Organization.id == API.organization_id,
        )
        .filter(
            WebhookDelivery.id == delivery_id,
            Organization.owner_id == current_user.id,
        )
        .first()
    )

    if not delivery:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook delivery not found",
        )

    if delivery.status == "DELIVERED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Webhook already delivered",
        )

    webhook = (
        db.query(Webhook)
        .filter(
            Webhook.id == delivery.webhook_id
        )
        .first()
    )

    if not webhook:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found",
        )

    payload = {
        "event_id": delivery.event_id,
        "event_type": webhook.event_type,
        "api_id": webhook.api_id,
    }

    updated_delivery = await deliver_webhook(
        db=db,
        webhook=webhook,
        delivery=delivery,
        payload=payload,
    )

    return updated_delivery
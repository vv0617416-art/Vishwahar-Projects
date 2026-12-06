from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.api_plan import APIPlan
from app.models.organization import Organization
from app.models.subscription import Subscription
from app.models.user import User
from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionResponse,
)
from app.services.email_service import (
    send_subscription_cancelled_email,
)


router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"],
)


# ============================================================
# CREATE SUBSCRIPTION - DEVELOPER
# ============================================================

@router.post(
    "/",
    response_model=SubscriptionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_subscription(
    request: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    api = (
        db.query(API)
        .filter(
            API.id == request.api_id,
            API.status == "PUBLISHED",
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published API not found",
        )

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == request.plan_id,
            APIPlan.api_id == request.api_id,
            APIPlan.is_active == True,
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active API plan not found",
        )

    existing_subscription = (
        db.query(Subscription)
        .filter(
            Subscription.developer_id == current_user.id,
            Subscription.api_id == request.api_id,
            Subscription.status == "ACTIVE",
        )
        .first()
    )

    if existing_subscription:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Active subscription already exists",
        )

    subscription = Subscription(
        developer_id=current_user.id,
        api_id=request.api_id,
        plan_id=request.plan_id,
        status="PENDING",
    )

    db.add(subscription)
    db.commit()
    db.refresh(subscription)

    return subscription


# ============================================================
# GET MY SUBSCRIPTIONS - DEVELOPER
# ============================================================

@router.get(
    "/",
    response_model=list[SubscriptionResponse],
)
def get_my_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    return (
        db.query(Subscription)
        .filter(
            Subscription.developer_id == current_user.id
        )
        .all()
    )


# ============================================================
# GET PROVIDER DEVELOPERS / SUBSCRIPTIONS - API PROVIDER
# ============================================================

@router.get(
    "/provider/developers",
    response_model=list[SubscriptionResponse],
)
def get_provider_developers(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization_ids = (
        db.query(Organization.id)
        .filter(
            Organization.owner_id == current_user.id
        )
        .subquery()
    )

    subscriptions = (
        db.query(Subscription)
        .join(API, Subscription.api_id == API.id)
        .filter(
            API.organization_id.in_(organization_ids)
        )
        .order_by(Subscription.id.desc())
        .all()
    )

    return subscriptions


# ============================================================
# GET SINGLE SUBSCRIPTION - DEVELOPER
# ============================================================

@router.get(
    "/{subscription_id}",
    response_model=SubscriptionResponse,
)
def get_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id,
            Subscription.developer_id == current_user.id,
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    return subscription


# ============================================================
# CANCEL SUBSCRIPTION - DEVELOPER
# ============================================================

@router.delete(
    "/{subscription_id}",
)
def cancel_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id,
            Subscription.developer_id == current_user.id,
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    api = (
        db.query(API)
        .filter(
            API.id == subscription.api_id
        )
        .first()
    )

    if subscription.status == "CANCELLED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Subscription is already cancelled",
        )

    subscription.status = "CANCELLED"

    db.commit()

    if api:
        try:
            send_subscription_cancelled_email(
                recipient=current_user.email,
                api_name=api.name,
            )
        except Exception:
            pass

    return {
        "message": "Subscription cancelled successfully"
    }
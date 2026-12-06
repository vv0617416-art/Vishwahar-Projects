
import httpx
import hmac
import os
import logging

from datetime import datetime
from dateutil.relativedelta import relativedelta

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Header
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import (
    PLAN_SERVICE_URL,
    INTERNAL_SERVICE_TOKEN
)
from app.core.dependencies import get_current_user
from app.models.subscription import Subscription, SubscriptionStatus
from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionResponse
)

router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)

logger = logging.getLogger(__name__)

NOTIFICATION_SERVICE_URL = os.getenv(
    "NOTIFICATION_SERVICE_URL",
    "http://127.0.0.1:8005"
)


def send_admin_notification(title: str, message: str, notification_type: str):
    payload = {
        "customer_id": None,
        "recipient_role": "Admin",
        "title": title,
        "message": message,
        "notification_type": notification_type
    }

    try:
        response = httpx.post(
            f"{NOTIFICATION_SERVICE_URL}/notifications/",
            json=payload,
            timeout=10
        )
        response.raise_for_status()

    except (httpx.RequestError, httpx.HTTPStatusError):
        logger.exception("Unable to send Admin notification")


@router.post(
    "/",
    response_model=SubscriptionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_subscription(
    data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "Customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can create subscriptions"
        )

    existing = db.query(Subscription).filter(
        Subscription.customer_id == current_user["id"],
        Subscription.status.in_([
            SubscriptionStatus.Pending,
            SubscriptionStatus.Active
        ])
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="You already have a pending or active subscription"
        )

    try:
        response = httpx.get(
            f"{PLAN_SERVICE_URL}/plans/{data.plan_id}",
            timeout=10
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Plan service is unavailable"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=404,
            detail="Active plan not found"
        )

    plan = response.json()

    subscription = Subscription(
        customer_id=current_user["id"],
        plan_id=plan["id"],
        plan_name=plan["name"],
        amount=plan["price"],
        duration=plan["duration"],
        status=SubscriptionStatus.Pending
    )

    db.add(subscription)
    db.commit()
    db.refresh(subscription)

    send_admin_notification(
        title="New Subscription Created",
        message=(
            f"Customer ID {current_user['id']} created "
            f"subscription #{subscription.id} for plan "
            f"{subscription.plan_name}."
        ),
        notification_type="Subscription"
    )

    return subscription


@router.get(
    "/",
    response_model=list[SubscriptionResponse]
)
def get_my_subscriptions(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return db.query(Subscription).filter(
        Subscription.customer_id == current_user["id"]
    ).order_by(Subscription.created_at.desc()).all()


# Admin-only: Get all customers' subscriptions
# Keep this route before /{subscription_id}
@router.get(
    "/admin/all",
    response_model=list[SubscriptionResponse]
)
def get_all_subscriptions(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(Subscription).order_by(
        Subscription.created_at.desc()
    ).all()


@router.get(
    "/{subscription_id}",
    response_model=SubscriptionResponse
)
def get_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id,
        Subscription.customer_id == current_user["id"]
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    return subscription


@router.patch(
    "/{subscription_id}/cancel",
    response_model=SubscriptionResponse
)
def cancel_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id,
        Subscription.customer_id == current_user["id"]
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    if subscription.status not in [
        SubscriptionStatus.Pending,
        SubscriptionStatus.Active
    ]:
        raise HTTPException(
            status_code=400,
            detail="This subscription cannot be cancelled"
        )

    subscription.status = SubscriptionStatus.Cancelled

    db.commit()
    db.refresh(subscription)

    send_admin_notification(
        title="Subscription Cancelled",
        message=(
            f"Customer ID {current_user['id']} cancelled "
            f"subscription #{subscription.id} "
            f"for plan {subscription.plan_name}."
        ),
        notification_type="Subscription"
    )

    return subscription


@router.post("/internal/{subscription_id}/activate")
def activate_subscription(
    subscription_id: int,
    internal_token: str = Header(
        None,
        alias="X-Internal-Token"
    ),
    db: Session = Depends(get_db)
):
    if not internal_token or not hmac.compare_digest(
        internal_token,
        INTERNAL_SERVICE_TOKEN or ""
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid internal service token"
        )

    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    if subscription.status == SubscriptionStatus.Active:
        return subscription

    if subscription.status != SubscriptionStatus.Pending:
        raise HTTPException(
            status_code=400,
            detail="Only pending subscriptions can be activated"
        )

    now = datetime.utcnow()

    subscription.start_date = now

    if subscription.duration == "Monthly":
        subscription.end_date = now + relativedelta(months=1)
    elif subscription.duration == "Yearly":
        subscription.end_date = now + relativedelta(years=1)
    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported plan duration"
        )

    subscription.status = SubscriptionStatus.Active

    db.commit()
    db.refresh(subscription)

    return subscription

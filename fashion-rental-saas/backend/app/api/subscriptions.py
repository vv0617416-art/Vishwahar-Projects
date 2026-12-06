from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, timedelta

from app.database.database import get_db
from app.models.subscription import Subscription
from app.core.dependencies import get_current_user
from app.schemas.subscription import SubscriptionCreate
from app.services.email_service import send_email

router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)
@router.post("/create")
def create_subscription(
    data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    existing = db.query(
        Subscription
    ).filter(
        Subscription.user_id == current_user.id,
        Subscription.status == "active"
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Active subscription already exists"
        )

    subscription = Subscription(
        user_id=current_user.id,
        plan=data.plan.lower(),
        status="active",
        start_date=date.today(),
        end_date=date.today() + timedelta(days=30)
    )

    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    send_email(
    to_email=current_user.email,
    subject="Subscription Activated",
    body=f"""
Your {subscription.plan.upper()}
subscription is active.

Valid until:

{subscription.end_date}
"""
)

    return subscription

@router.get("/me")
def my_subscription(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.user_id == current_user.id
    ).order_by(
        Subscription.id.desc()
    ).first()

    return subscription
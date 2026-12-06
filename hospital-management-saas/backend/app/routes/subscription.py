from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.subscription import Subscription
from app.models.hospital import Hospital
from app.models.user import User

from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionUpdate,
    SubscriptionResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)


@router.post("/", response_model=SubscriptionResponse)
def create_subscription(
    subscription: SubscriptionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Super Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can create subscriptions"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == subscription.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    new_subscription = Subscription(
        hospital_id=subscription.hospital_id,
        plan_name=subscription.plan_name,
        price=subscription.price,
        start_date=subscription.start_date,
        end_date=subscription.end_date,
        status=subscription.status
    )

    db.add(new_subscription)
    db.commit()
    db.refresh(new_subscription)

    return new_subscription


@router.get("/", response_model=list[SubscriptionResponse])
def get_subscriptions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return db.query(Subscription).all()


@router.get("/{subscription_id}", response_model=SubscriptionResponse)
def get_subscription(
    subscription_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    return subscription


@router.put("/{subscription_id}", response_model=SubscriptionResponse)
def update_subscription(
    subscription_id: int,
    subscription: SubscriptionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Super Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can update subscriptions"
        )

    db_subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id
    ).first()

    if not db_subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    db_subscription.plan_name = subscription.plan_name
    db_subscription.price = subscription.price
    db_subscription.start_date = subscription.start_date
    db_subscription.end_date = subscription.end_date
    db_subscription.status = subscription.status

    db.commit()
    db.refresh(db_subscription)

    return db_subscription


@router.delete("/{subscription_id}")
def delete_subscription(
    subscription_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Super Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can delete subscriptions"
        )

    subscription = db.query(Subscription).filter(
        Subscription.id == subscription_id
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    db.delete(subscription)
    db.commit()

    return {
        "message": "Subscription deleted successfully"
    }
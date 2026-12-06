from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.subscription import Subscription
from app.models.organization import Organization
from app.models.user import User

from app.schemas.subscription import (
    SubscriptionCreate,
    SubscriptionUpdate,
    SubscriptionResponse,
)

from app.core.dependencies import require_role


router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"],
)




@router.post(
    "/",
    response_model=SubscriptionResponse,
)
def create_subscription(
    subscription_data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    
    allowed_plans = ["free", "pro"]

    if subscription_data.plan.lower() not in allowed_plans:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid plan. Allowed plans: free, pro",
        )

    
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == subscription_data.organization_id
        )
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    
    if current_user.organization_id != organization.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can manage only your own organization",
        )

    
    existing_subscription = (
        db.query(Subscription)
        .filter(
            Subscription.organization_id
            == subscription_data.organization_id
        )
        .first()
    )

    if existing_subscription:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Subscription already exists for this organization",
        )

    
    new_subscription = Subscription(
        organization_id=subscription_data.organization_id,
        plan=subscription_data.plan.lower(),
        status="active",
    )

    db.add(new_subscription)

    
    organization.subscription_plan = subscription_data.plan.lower()

    db.commit()
    db.refresh(new_subscription)

    return new_subscription




@router.get(
    "/",
    response_model=list[SubscriptionResponse],
)
def get_all_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    
    return (
        db.query(Subscription)
        .filter(
            Subscription.organization_id
            == current_user.organization_id
        )
        .all()
    )


@router.get(
    "/my-subscription",
    response_model=SubscriptionResponse,
)
def get_my_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to any organization",
        )

    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.organization_id
            == current_user.organization_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    return subscription



@router.get(
    "/{subscription_id}",
    response_model=SubscriptionResponse,
)
def get_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    if (
        subscription.organization_id
        != current_user.organization_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot access this subscription",
        )

    return subscription




@router.put(
    "/{subscription_id}",
    response_model=SubscriptionResponse,
)
def update_subscription(
    subscription_id: int,
    subscription_data: SubscriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    if (
        subscription.organization_id
        != current_user.organization_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot update this subscription",
        )


    if subscription_data.plan is not None:
        allowed_plans = ["free", "pro"]

        plan = subscription_data.plan.lower()

        if plan not in allowed_plans:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid plan. Allowed plans: free, pro",
            )

        subscription.plan = plan

        
        organization = (
            db.query(Organization)
            .filter(
                Organization.id == subscription.organization_id
            )
            .first()
        )

        if organization:
            organization.subscription_plan = plan

    if subscription_data.status is not None:
        subscription.status = subscription_data.status

    if subscription_data.expiry_date is not None:
        subscription.expiry_date = subscription_data.expiry_date

    db.commit()
    db.refresh(subscription)

    return subscription


@router.delete("/{subscription_id}")
def delete_subscription(
    subscription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    if (
        subscription.organization_id
        != current_user.organization_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot delete this subscription",
        )

    db.delete(subscription)
    db.commit()

    return {
        "message": "Subscription deleted successfully"
    }
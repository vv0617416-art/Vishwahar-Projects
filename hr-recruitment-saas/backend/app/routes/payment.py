from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

import os
import stripe

from app.db.database import get_db

from app.models.user import User
from app.models.payment import Payment
from app.models.subscription import Subscription
from app.models.organization import Organization

from app.schemas.payment import (
    PaymentIntentCreate,
    PaymentConfirm,
    PaymentResponse,
)

from app.core.dependencies import require_role


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)



stripe.api_key = os.getenv("STRIPE_SECRET_KEY")




@router.post("/create-intent")
def create_payment_intent(
    payment_data: PaymentIntentCreate,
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

    
    plan = payment_data.plan.lower()

    if plan != "pro":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Pro plan payment is currently supported",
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

    
    amount_in_rupees = 999
    amount_in_paise = amount_in_rupees * 100

    try:
       
        payment_intent = stripe.PaymentIntent.create(
    amount=amount_in_paise,
    currency="inr",
    automatic_payment_methods={
        "enabled": True,
    },
    metadata={
        "organization_id": str(
            current_user.organization_id
        ),
        "subscription_id": str(subscription.id),
        "plan": "pro",
    },
)

    except stripe.StripeError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    
    new_payment = Payment(
        organization_id=current_user.organization_id,
        subscription_id=subscription.id,
        amount=amount_in_rupees,
        currency="inr",
        stripe_payment_intent_id=payment_intent.id,
        status="pending",
    )

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return {
        "message": "Payment intent created successfully",
        "payment_id": new_payment.id,
        "payment_intent_id": payment_intent.id,
        "client_secret": payment_intent.client_secret,
        "amount": amount_in_rupees,
        "currency": "inr",
    }




@router.post(
    "/confirm",
    response_model=PaymentResponse,
)
def confirm_payment(
    payment_data: PaymentConfirm,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin")
    ),
):
    
    payment = (
        db.query(Payment)
        .filter(
            Payment.stripe_payment_intent_id
            == payment_data.payment_intent_id
        )
        .first()
    )

    if payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )

    
    if payment.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot access this payment",
        )

    try:
       
        payment_intent = stripe.PaymentIntent.retrieve(
            payment_data.payment_intent_id
        )

    except stripe.StripeError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    
    if payment_intent.status != "succeeded":
        payment.status = payment_intent.status

        db.commit()
        db.refresh(payment)

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Payment not completed. "
                f"Current status: {payment_intent.status}"
            ),
        )

    
    payment.status = "succeeded"

    
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == payment.subscription_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    
    subscription.plan = "pro"
    subscription.status = "active"

    
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == payment.organization_id
        )
        .first()
    )

    if organization:
        organization.subscription_plan = "pro"

    db.commit()
    db.refresh(payment)

    return payment




@router.get(
    "/history",
    response_model=list[PaymentResponse],
)
def get_payment_history(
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

    payments = (
        db.query(Payment)
        .filter(
            Payment.organization_id
            == current_user.organization_id
        )
        .order_by(Payment.id.desc())
        .all()
    )

    return payments




@router.get(
    "/",
    response_model=list[PaymentResponse],
)
def get_payments(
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

    payments = (
        db.query(Payment)
        .filter(
            Payment.organization_id
            == current_user.organization_id
        )
        .all()
    )

    return payments
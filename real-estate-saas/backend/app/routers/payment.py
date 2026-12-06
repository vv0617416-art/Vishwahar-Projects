from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import stripe

from app.db.database import get_db
from app.models.lease import Lease
from app.models.rent_payment import RentPayment
from app.models.user import User
from app.core.security import require_role
from app.utils.stripe import stripe
from app.services.email_service import send_email
from typing import List
import asyncio

from app.schemas.rent_payment import (
    PaymentCreate,
    PaymentConfirm,
    PaymentResponse,
    RefundRequest,
)
from app.models.property import Property

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


@router.post(
    "/create",
    status_code=status.HTTP_201_CREATED
)
def create_payment(
    payment: PaymentCreate,
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    
    lease = (
        db.query(Lease)
        .filter(Lease.id == payment.lease_id)
        .first()
    )

    if not lease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lease not found."
        )

    
    if lease.tenant_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can pay only for your own lease."
        )

    
    if lease.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lease is not active."
        )

    
    payment_intent = stripe.PaymentIntent.create(
        amount=int(payment.amount * 100),
        currency="inr",
        payment_method_types=["card"]
    )

    
    rent_payment = RentPayment(
        lease_id=payment.lease_id,
        amount=payment.amount,
        payment_status="pending",
        stripe_payment_id=payment_intent.id,
        payment_type=payment.payment_type
    )

    db.add(rent_payment)
    db.commit()
    db.refresh(rent_payment)

    return {
        "message": "Payment Intent Created Successfully",
        "payment_id": rent_payment.id,
        "payment_intent_id": payment_intent.id,
        "client_secret": payment_intent.client_secret
    }


@router.post(
    "/confirm",
    response_model=PaymentResponse
)
def confirm_payment(
    payment: PaymentConfirm,
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    # Get Payment
    rent_payment = (
        db.query(RentPayment)
        .filter(
            RentPayment.stripe_payment_id == payment.payment_intent_id
        )
        .first()
    )

    if not rent_payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found."
        )

    
    lease = (
        db.query(Lease)
        .filter(Lease.id == rent_payment.lease_id)
        .first()
    )

    if lease.tenant_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )


    rent_payment.payment_status = "paid"
    rent_payment.payment_date = datetime.now(timezone.utc)

    db.commit()
    db.refresh(rent_payment)


    tenant = (
        db.query(User)
        .filter(User.id == lease.tenant_id)
        .first()
    )

    
    subject = "Payment Successful"

    body = f"""
    <h2>Payment Confirmation</h2>

    <p>Hello {tenant.full_name},</p>

    <p>Your payment has been received successfully.</p>

    <p><b>Amount Paid:</b> ₹{rent_payment.amount}</p>

    <p><b>Payment Type:</b> {rent_payment.payment_type}</p>

    <p>Thank you for your payment.</p>

    <p>Regards,<br>
    Real Estate SaaS Team</p>
    """

    try:
        asyncio.run(
            send_email(
                subject=subject,
                recipients=[tenant.email],
                body=body
            )
        )
    except Exception as e:
        print("Email Error:", e)

    return rent_payment


@router.get(
    "/my-payments",
    response_model=List[PaymentResponse]
)
def get_my_payments(
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(
            Lease.tenant_id == current_user["user_id"]
        )
        .order_by(RentPayment.payment_date.desc())
        .all()
    )

    return payments


@router.get(
    "/property/{property_id}",
    response_model=list[PaymentResponse]
)
def get_property_payments(
    property_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    # Check Property
    property = (
        db.query(Property)
        .filter(Property.id == property_id)
        .first()
    )

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found."
        )

    
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

    payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(
            Lease.property_id == property_id
        )
        .order_by(RentPayment.payment_date.desc())
        .all()
    )

    return payments


@router.post(
    "/refund",
    response_model=PaymentResponse
)
def refund_payment(
    refund: RefundRequest,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):


    payment = (
        db.query(RentPayment)
        .filter(RentPayment.id == refund.payment_id)
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found."
        )

    
    if payment.payment_status != "paid":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only paid payments can be refunded."
        )

    
    lease = (
        db.query(Lease)
        .filter(Lease.id == payment.lease_id)
        .first()
    )

    
    property = (
        db.query(Property)
        .filter(Property.id == lease.property_id)
        .first()
    )


    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

    
    if payment.payment_type != "security_deposit":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only security deposit payments can be refunded."
        )

 

    payment.payment_status = "refunded"

    db.commit()
    db.refresh(payment)

    return payment
@router.get(
    "/owner-payments",
    response_model=List[PaymentResponse]
)
def get_owner_payments(
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    payments = (
        db.query(RentPayment)
        .join(Lease, RentPayment.lease_id == Lease.id)
        .join(Property, Lease.property_id == Property.id)
        .filter(
            Property.owner_id == current_user["user_id"]
        )
        .order_by(RentPayment.payment_date.desc())
        .all()
    )

    return payments
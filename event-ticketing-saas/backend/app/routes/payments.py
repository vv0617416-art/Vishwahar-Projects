from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import stripe

from app.core.config import settings
from app.core.deps import get_customer
from app.db.database import get_db

from app.models.booking import Booking
from app.models.payment import Payment
from app.models.user import User

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentStatusResponse,
    PaymentConfirm,
)

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)



@router.post(
    "/create",
    response_model=PaymentResponse
)
def create_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):


    # Get customer booking
    

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == payment.booking_id,
            Booking.customer_id == current_user.id,
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    
    # Check existing payment
    

    existing_payment = (
        db.query(Payment)
        .filter(
            Payment.booking_id == booking.id
        )
        .first()
    )

    
    # If payment already exists

    if existing_payment:

        # Already paid
        if existing_payment.payment_status == "paid":
            raise HTTPException(
                status_code=400,
                detail="Booking already paid",
            )

        # Existing pending payment
        try:
            payment_intent = stripe.PaymentIntent.retrieve(
                existing_payment.stripe_payment_id
            )

            # If Stripe payment is already successful
            if payment_intent.status == "succeeded":

                existing_payment.payment_status = "paid"
                booking.payment_status = "paid"

                db.commit()

                raise HTTPException(
                    status_code=400,
                    detail="Booking already paid",
                )

            # Existing payment can still be used
            return {
                "client_secret": payment_intent.client_secret,
                "payment_intent_id": payment_intent.id,
            }

        except stripe.error.StripeError as e:
            print("Stripe Error:", e)

            raise HTTPException(
                status_code=400,
                detail="Unable to retrieve existing Stripe payment",
            )

    
    # Create new Stripe PaymentIntent


    try:

        payment_intent = stripe.PaymentIntent.create(
            amount=int(booking.total_amount * 100),
            currency="inr",
        )

    except stripe.error.StripeError as e:

        print("Stripe Error:", e)

        raise HTTPException(
            status_code=400,
            detail="Stripe payment creation failed",
        )

    
    # Save payment in database
    

    new_payment = Payment(
        booking_id=booking.id,
        stripe_payment_id=payment_intent.id,
        amount=booking.total_amount,
        payment_status="pending",
    )

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    
    # Response
    

    return {
        "client_secret": payment_intent.client_secret,
        "payment_intent_id": payment_intent.id,
    }



@router.get(
    "/{payment_id}",
    response_model=PaymentStatusResponse
)
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    payment = (
        db.query(Payment)
        .join(Booking)
        .filter(
            Payment.id == payment_id,
            Booking.customer_id == current_user.id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    return payment




@router.post("/confirm")
def confirm_payment(
    payment: PaymentConfirm,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    
    # Find payment
    

    db_payment = (
        db.query(Payment)
        .join(Booking)
        .filter(
            Payment.stripe_payment_id == payment.payment_intent_id,
            Booking.customer_id == current_user.id,
        )
        .first()
    )

    if not db_payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    
    # Retrieve Stripe PaymentIntent
    

    try:

        payment_intent = stripe.PaymentIntent.retrieve(
            payment.payment_intent_id
        )

    except stripe.error.StripeError as e:

        print("Stripe Error:", e)

        raise HTTPException(
            status_code=400,
            detail="Unable to retrieve Stripe payment",
        )

    
    # Check Stripe status
    

    if payment_intent.status != "succeeded":

        raise HTTPException(
            status_code=400,
            detail=f"Payment not completed. Stripe status: {payment_intent.status}",
        )

    
    # Update payment


    db_payment.payment_status = "paid"

    
    # Update booking
    

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == db_payment.booking_id
        )
        .first()
    )

    if booking:
        booking.payment_status = "paid"

  
    db.commit()

    return {
        "message": "Payment successful",
        "payment_intent_id": payment_intent.id,
        "booking_id": db_payment.booking_id,
        "amount": db_payment.amount,
    }
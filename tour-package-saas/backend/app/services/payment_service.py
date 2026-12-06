from sqlalchemy.orm import Session
import stripe

from app.core.config import settings
from app.models.booking import Booking
from app.models.payment import Payment

stripe.api_key = settings.STRIPE_SECRET_KEY


def create_payment(
    booking_id: int,
    db: Session
):
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id)
        .first()
    )

    if booking is None:
        return None

    existing_payment = (
        db.query(Payment)
        .filter(Payment.booking_id == booking_id)
        .first()
    )

    if existing_payment:

        try:

            checkout_session = stripe.checkout.Session.retrieve(
                existing_payment.stripe_payment_id
            )

            print("Existing Session:", checkout_session.id)
            print("Existing URL:", checkout_session.url)

            if checkout_session.url:
                return {
                    "checkout_url": checkout_session.url
                }

        except Exception as e:
            print("Stripe Retrieve Error:", e)

        db.delete(existing_payment)
        db.commit()

    checkout_session = stripe.checkout.Session.create(

        payment_method_types=["card"],

        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": f"Tour Booking #{booking.id}"
                    },
                    "unit_amount": int(
                        booking.total_amount * 100
                    )
                },
                "quantity": 1
            }
        ],

        mode="payment",

        success_url="http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}",

        cancel_url="http://localhost:5173/payment-cancel"

    )

    print("New Session:", checkout_session.id)
    print("New URL:", checkout_session.url)

    payment = Payment(
        booking_id=booking.id,
        stripe_payment_id=checkout_session.id,
        amount=booking.total_amount,
        status="pending"
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return {
        "checkout_url": checkout_session.url
    }


def update_payment_success(
    session_id: str,
    db: Session
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.stripe_payment_id == session_id
        )
        .first()
    )

    if payment is None:
        return None

    payment.status = "completed"

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == payment.booking_id
        )
        .first()
    )

    if booking:
        booking.payment_status = "completed"

    db.commit()

    db.refresh(payment)

    return payment


def get_payment_by_booking(
    booking_id: int,
    db: Session
):
    return (
        db.query(Payment)
        .filter(
            Payment.booking_id == booking_id
        )
        .first()
    )
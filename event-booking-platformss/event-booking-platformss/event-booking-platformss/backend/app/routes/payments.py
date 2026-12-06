from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request
)

from sqlalchemy.orm import Session

import stripe

from app.db.database import get_db

from app.models.booking import Booking
from app.models.payment import Payment

from app.schemas.payment import (
    CreatePaymentSession
)

from app.utils.dependencies import (
    get_current_user
)

from app.config import (
    STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET
)

stripe.api_key = STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


# CREATE PAYMENT SESSION
@router.post("/create-session")
def create_payment_session(
    data: CreatePaymentSession,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    booking = db.query(Booking).filter(
        Booking.id == data.booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:

        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],

        line_items=[
            {
                "price_data": {
                    "currency": "inr",

                    "product_data": {
                        "name": f"Booking #{booking.id}"
                    },

                    "unit_amount": int(
                        booking.total_price * 100
                    )
                },

                "quantity": 1
            }
        ],

        mode="payment",

        success_url="http://localhost:5173/success",

        cancel_url="http://localhost:5173/cancel"
        
    )

    payment = Payment(
        booking_id=booking.id,
        stripe_session_id=session.id,
        amount=booking.total_price,
        status="pending"
    )

    db.add(payment)

    db.commit()

    return {
        "checkout_url": session.url
    }


# STRIPE WEBHOOK
@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    payload = await request.body()

    sig_header = request.headers.get(
        "stripe-signature"
    )

    try:

        event = stripe.Webhook.construct_event(
            payload,
            sig_header,
            STRIPE_WEBHOOK_SECRET
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Webhook error"
        )

    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]

        payment = db.query(Payment).filter(
            Payment.stripe_session_id == session["id"]
        ).first()

        if payment:

            payment.status = "paid"

            db.commit()

    return {
        "message": "Webhook received"
    }
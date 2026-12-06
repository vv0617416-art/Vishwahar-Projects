from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import stripe

from app.core.config import settings
from app.database.database import get_db

from app.models.payment import Payment
from app.schemas.payment import PaymentCreate
from fastapi import Request, HTTPException
from app.models.rental_order import RentalOrder

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


# Stripe Checkout
@router.post("/create-checkout")
def create_checkout():

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        mode="payment",
        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": "Fashion Rental"
                    },
                    "unit_amount": 100000
                },
                "quantity": 1
            }
        ],
        success_url="http://localhost:5173/success",
        cancel_url="http://localhost:5173/cancel"
    )

    return {
        "checkout_url": session.url
    }


# Save Payment Record
@router.post("/create")
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db)
):

    payment = Payment(
        reference_id=data.reference_id,
        payment_type=data.payment_type,
        amount=data.amount,
        status="paid"
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment


# Get All Payments
@router.get("/")
def get_payments(
    db: Session = Depends(get_db)
):

    return db.query(
        Payment
    ).all()

@router.post("/webhook")
async def stripe_webhook(request: Request):

    payload = await request.body()

    sig_header = request.headers.get(
        "stripe-signature"
    )

    try:

        event = stripe.Webhook.construct_event(
            payload,
            sig_header,
            settings.STRIPE_WEBHOOK_SECRET
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Webhook Error"
        )

    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]

        print(
            "Payment successful:",
            session["id"]
        )

    return {
        "status": "success"
    }
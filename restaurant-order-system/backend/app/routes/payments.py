import stripe

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.order import Order
from app.models.payment import Payment
from app.models.user import User
from app.schemas.payment import CheckoutSessionResponse
from app.services.stripe_service import create_checkout_session


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)



@router.post(
    "/create-checkout-session",
    response_model=CheckoutSessionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment_checkout(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check order
    order = (
        db.query(Order)
        .filter(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Cancelled order cannot be paid
    if order.status == "CANCELLED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot make payment for a cancelled order",
        )

    # Check existing payment
    existing_payment = (
        db.query(Payment)
        .filter(
            Payment.order_id == order.id
        )
        .first()
    )

    if existing_payment:
        if existing_payment.status == "PAID":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order is already paid",
            )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment already exists for this order",
        )

    # Convert amount to paise
    amount = int(
        float(order.total_amount) * 100
    )

    try:
        session = create_checkout_session(
            order_id=order.id,
            amount=amount,
            user_email=current_user.email,
        )

    except stripe.error.StripeError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    # Create payment record
    payment = Payment(
        order_id=order.id,
        user_id=current_user.id,
        amount=order.total_amount,
        stripe_session_id=session.id,
        status="PENDING",
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return {
        "payment_id": payment.id,
        "order_id": order.id,
        "amount": payment.amount,
        "status": payment.status,
        "checkout_url": session.url,
    }




@router.post(
    "/webhook",
)
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
):
    payload = await request.body()

    signature = request.headers.get(
        "stripe-signature"
    )

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe signature",
        )

    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe webhook secret is not configured",
        )


    try:
        event = stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook payload",
        )

    except stripe.error.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Stripe signature",
        )



    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]

        # Stripe Session object
        session_id = session.id

        payment = (
            db.query(Payment)
            .filter(
                Payment.stripe_session_id == session_id
            )
            .first()
        )

        if payment:

            payment.status = "PAID"

            # Stripe Session object
            payment_intent_id = session.payment_intent

            if payment_intent_id:
                payment.stripe_payment_intent_id = (
                    payment_intent_id
                )

            db.commit()


    elif event["type"] == "payment_intent.succeeded":

        payment_intent = event["data"]["object"]

        # Stripe PaymentIntent object
        payment_intent_id = payment_intent.id

        payment = (
            db.query(Payment)
            .filter(
                Payment.stripe_payment_intent_id
                == payment_intent_id
            )
            .first()
        )

        if payment:
            payment.status = "PAID"
            db.commit()

 

    return {
        "message": "Webhook received successfully"
    }
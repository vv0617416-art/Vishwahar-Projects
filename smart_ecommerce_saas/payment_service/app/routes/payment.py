
import uuid
import stripe
import requests

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    require_role,
    get_access_token
)

from app.models.payment import Payment
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse
)


router = APIRouter(
    prefix="/payments",
    tags=["Payment Management"]
)

stripe.api_key = settings.STRIPE_SECRET_KEY


# --------------------------------------------------
# CREATE STRIPE CHECKOUT SESSION
# --------------------------------------------------

@router.post("/", response_model=PaymentResponse)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Customer")),
    access_token: str = Depends(get_access_token)
):

    # Get Order Details from Order Service
    try:
        response = requests.get(
            f"{settings.ORDER_SERVICE_URL}/orders/{payment_data.order_id}",
            headers={
                "Authorization": f"Bearer {access_token}"
            },
            timeout=10
        )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=503,
                detail="Unable to retrieve order details"
            )

        order = response.json()

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Order Service is unavailable"
        )

    # Verify Order Owner
    if order["customer_id"] != current_user["id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot pay for another customer's order"
        )

    # Verify Order Status
    if order["status"] in ["Cancelled", "Delivered"]:
        raise HTTPException(
            status_code=400,
            detail="Payment is not allowed for this order"
        )

    # Prevent Duplicate Successful Payment
    existing_payment = db.query(Payment).filter(
        Payment.order_id == payment_data.order_id,
        Payment.status == "Success"
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="This order has already been paid"
        )

    # Prevent another active Checkout Session
    existing_pending = db.query(Payment).filter(
        Payment.order_id == payment_data.order_id,
        Payment.status == "Pending",
        Payment.stripe_session_id.isnot(None)
    ).first()

    if existing_pending:
        raise HTTPException(
            status_code=400,
            detail="A payment session already exists for this order"
        )

    # Create Pending Payment Record
    payment = Payment(
        order_id=payment_data.order_id,
        customer_id=current_user["id"],
        amount=float(order["total_amount"]),
        payment_method="Stripe",
        status="Pending",
        transaction_id=f"TXN-{uuid.uuid4().hex[:12].upper()}"
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    try:
        # Convert INR to Paise
        amount_in_paise = int(round(payment.amount * 100))

        if amount_in_paise <= 0:
            raise HTTPException(
                status_code=400,
                detail="Invalid payment amount"
            )

        # Create Stripe Checkout Session
        # Payment methods are managed in Stripe Dashboard
        checkout_session = stripe.checkout.Session.create(
            mode="payment",

            line_items=[
                {
                    "price_data": {
                        "currency": "inr",
                        "product_data": {
                            "name": f"E-Commerce Order #{order['id']}"
                        },
                        "unit_amount": amount_in_paise
                    },
                    "quantity": 1
                }
            ],

            metadata={
                "payment_id": str(payment.id),
                "order_id": str(order["id"]),
                "customer_id": str(current_user["id"])
            },

            client_reference_id=str(payment.id),

            success_url=settings.STRIPE_SUCCESS_URL,

            cancel_url=settings.STRIPE_CANCEL_URL,

            idempotency_key=f"payment-{payment.id}"
        )

        # Save Stripe Session Details
        payment.stripe_session_id = checkout_session.id
        payment.checkout_url = checkout_session.url

        db.commit()
        db.refresh(payment)

        return payment

    except stripe.StripeError as e:

        print("\n========== STRIPE ERROR ==========")
        print("Error Type:", type(e).__name__)
        print("Error Message:", str(e))
        print("Error Code:", getattr(e, "code", None))
        print("Error Parameter:", getattr(e, "param", None))
        print("Request ID:", getattr(e, "request_id", None))
        print("==================================\n")

        payment.status = "Failed"
        db.commit()

        raise HTTPException(
            status_code=502,
            detail="Stripe Checkout failed. Check Payment Service terminal."
        )

    except HTTPException:
        payment.status = "Failed"
        db.commit()
        raise

    except Exception as e:

        print("\n========== PAYMENT ERROR ==========")
        print("Error:", str(e))
        print("===================================\n")

        payment.status = "Failed"
        db.commit()

        raise HTTPException(
            status_code=500,
            detail="Payment creation failed"
        )


# --------------------------------------------------
# STRIPE WEBHOOK
# --------------------------------------------------

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    payload = await request.body()

    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=400,
            detail="Missing Stripe signature"
        )

    # Verify Stripe Webhook Signature
    try:
        event = stripe.Webhook.construct_event(
            payload=payload,
            sig_header=signature,
            secret=settings.STRIPE_WEBHOOK_SECRET
        )

    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(
            status_code=400,
            detail="Invalid Stripe webhook signature"
        )

    event_type = event["type"]

    # Convert Stripe object into a Python dictionary
    session = event["data"]["object"].to_dict()

    handled_events = [
        "checkout.session.completed",
        "checkout.session.async_payment_succeeded",
        "checkout.session.async_payment_failed",
        "checkout.session.expired"
    ]

    # Ignore unrelated events
    if event_type not in handled_events:
        return {
            "message": "Event received",
            "event_type": event_type
        }

    # Find Payment using Stripe Session ID
    payment = db.query(Payment).filter(
        Payment.stripe_session_id == session["id"]
    ).first()

    if not payment:
        return {
            "message": "Payment record not found",
            "stripe_session_id": session["id"]
        }

    # Successful Payment Events
    if event_type in [
        "checkout.session.completed",
        "checkout.session.async_payment_succeeded"
    ]:

        expected_amount = int(round(payment.amount * 100))

        actual_amount = session.get("amount_total")
        actual_currency = session.get("currency")

        # Verify Amount and Currency
        if (
            actual_amount != expected_amount
            or actual_currency != "inr"
        ):
            raise HTTPException(
                status_code=400,
                detail="Stripe payment amount or currency mismatch"
            )

        # Confirm Payment Status
        if (
            session.get("payment_status") == "paid"
            or event_type == "checkout.session.async_payment_succeeded"
        ):

            payment.status = "Success"

            payment_intent = session.get("payment_intent")

            if isinstance(payment_intent, str):
                payment.stripe_payment_intent_id = payment_intent

            elif isinstance(payment_intent, dict):
                payment.stripe_payment_intent_id = payment_intent.get("id")

    # Failed Payment Event
    elif event_type == "checkout.session.async_payment_failed":

        if payment.status != "Success":
            payment.status = "Failed"

    # Expired Checkout Session
    elif event_type == "checkout.session.expired":

        if payment.status != "Success":
            payment.status = "Failed"

    db.commit()
    db.refresh(payment)

    return {
        "message": "Webhook processed successfully",
        "event_type": event_type,
        "payment_id": payment.id,
        "payment_status": payment.status
    }


# --------------------------------------------------
# CUSTOMER PAYMENT HISTORY
# --------------------------------------------------

@router.get("/my", response_model=list[PaymentResponse])
def get_my_payments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Customer"))
):

    return (
        db.query(Payment)
        .filter(
            Payment.customer_id == current_user["id"]
        )
        .order_by(Payment.id.desc())
        .all()
    )


# --------------------------------------------------
# ADMIN - GET ALL PAYMENTS
# --------------------------------------------------

@router.get("/", response_model=list[PaymentResponse])
def get_all_payments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    return (
        db.query(Payment)
        .order_by(Payment.id.desc())
        .all()
    )


# --------------------------------------------------
# GET PAYMENT BY ID
# --------------------------------------------------

@router.get("/{payment_id}", response_model=PaymentResponse)
def get_payment_by_id(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    if (
        current_user["role"] != "Admin"
        and payment.customer_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this payment"
        )

    return payment

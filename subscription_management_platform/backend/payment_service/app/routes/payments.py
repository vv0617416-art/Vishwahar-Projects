
import stripe
import httpx

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Header
)
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)
from sqlalchemy.orm import Session
from jose import jwt, JWTError

from app.core.database import get_db
from app.core.config import (
    SECRET_KEY,
    ALGORITHM,
    STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET,
    SUBSCRIPTION_SERVICE_URL,
    NOTIFICATION_SERVICE_URL,
    INTERNAL_SERVICE_TOKEN
)
from app.models.payment import (
    Payment,
    PaymentStatus,
    ProcessedWebhook
)
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    CheckoutResponse
)

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)

security = HTTPBearer()

stripe.api_key = STRIPE_SECRET_KEY


# --------------------------------
# JWT Authentication
# --------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        return {
            "id": int(payload["sub"]),
            "role": payload.get("role")
        }

    except (JWTError, KeyError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# --------------------------------
# Create Stripe Checkout
# --------------------------------

@router.post(
    "/checkout",
    response_model=CheckoutResponse
)
def create_checkout(
    data: PaymentCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if user["role"] != "Customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can make payments"
        )

    authorization = f"Bearer {credentials.credentials}"

    try:
        response = httpx.get(
            f"{SUBSCRIPTION_SERVICE_URL}/subscriptions/{data.subscription_id}",
            headers={
                "Authorization": authorization
            },
            timeout=10
        )

    except httpx.RequestError as e:
        print("SUBSCRIPTION SERVICE ERROR:", str(e))

        raise HTTPException(
            status_code=503,
            detail="Subscription service unavailable"
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail="Unable to fetch subscription details"
        )

    subscription = response.json()

    if subscription["customer_id"] != user["id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot pay for another customer's subscription"
        )

    if subscription["status"] != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending subscriptions can be paid"
        )

    existing = db.query(Payment).filter(
        Payment.subscription_id == data.subscription_id
    ).first()

    if existing:

        if existing.status == PaymentStatus.Succeeded:
            raise HTTPException(
                status_code=400,
                detail="Payment already completed"
            )

        if existing.stripe_session_id:

            try:
                old_session = stripe.checkout.Session.retrieve(
                    existing.stripe_session_id
                )

                if old_session.status == "open":
                    return {
                        "payment_id": existing.id,
                        "checkout_url": old_session.url
                    }

                if old_session.status == "complete":
                    raise HTTPException(
                        status_code=400,
                        detail="Checkout completed. Waiting for webhook confirmation."
                    )

            except HTTPException:
                raise

            except stripe.StripeError as e:
                print("STRIPE RETRIEVE ERROR:", str(e))

                raise HTTPException(
                    status_code=502,
                    detail="Unable to retrieve existing Stripe checkout session"
                )

    if existing:
        payment = existing

    else:
        payment = Payment(
            subscription_id=subscription["id"],
            customer_id=user["id"],
            amount=subscription["amount"],
            currency="inr",
            status=PaymentStatus.Pending
        )

        db.add(payment)

        try:
            db.commit()
            db.refresh(payment)

        except Exception as e:
            db.rollback()
            print("PAYMENT RECORD ERROR:", str(e))

            raise HTTPException(
                status_code=500,
                detail="Unable to create payment record"
            )

    try:

        session = stripe.checkout.Session.create(
            mode="payment",

            line_items=[
                {
                    "price_data": {
                        "currency": "inr",

                        "product_data": {
                            "name": subscription["plan_name"]
                        },

                        "unit_amount": int(
                            float(subscription["amount"]) * 100
                        )
                    },

                    "quantity": 1
                }
            ],

            success_url=(
                "http://localhost:5173/payment/success"
            ),

            cancel_url=(
                "http://localhost:5173/payment/cancel"
            ),

            metadata={
                "payment_id": str(payment.id),
                "subscription_id": str(subscription["id"])
            }
        )

        payment.stripe_session_id = session.id

        db.commit()
        db.refresh(payment)

        return {
            "payment_id": payment.id,
            "checkout_url": session.url
        }

    except stripe.StripeError as e:

        db.rollback()

        print("STRIPE CHECKOUT ERROR:", str(e))
        print("ERROR TYPE:", type(e).__name__)
        print("REQUEST ID:", getattr(e, "request_id", None))

        raise HTTPException(
            status_code=502,
            detail=f"Stripe Error: {str(e)}"
        )

    except Exception as e:

        db.rollback()

        print("PAYMENT CHECKOUT ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Internal payment processing error"
        )


# --------------------------------
# Stripe Webhook
# --------------------------------

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(
        None,
        alias="Stripe-Signature"
    ),
    db: Session = Depends(get_db)
):

    payload = await request.body()

    if not stripe_signature:
        raise HTTPException(
            status_code=400,
            detail="Stripe signature missing"
        )

    try:
        event = stripe.Webhook.construct_event(
            payload,
            stripe_signature,
            STRIPE_WEBHOOK_SECRET
        )

    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(
            status_code=400,
            detail="Invalid webhook signature"
        )

    event_id = event["id"]

    processed = db.query(ProcessedWebhook).filter(
        ProcessedWebhook.stripe_event_id == event_id
    ).first()

    if processed:
        return {
            "message": "Webhook already processed"
        }

    # Store notification details only when payment
    # changes from Pending to Succeeded.
    notification_data = None

    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]._to_dict_recursive()

        payment_id = session.get(
            "metadata", {}
        ).get("payment_id")

        if payment_id:

            payment = db.query(Payment).filter(
                Payment.id == int(payment_id)
            ).first()

            if not payment:
                raise HTTPException(
                    status_code=404,
                    detail="Payment record not found"
                )

            if payment.status != PaymentStatus.Succeeded:

                if session.get("payment_status") != "paid":
                    raise HTTPException(
                        status_code=400,
                        detail="Stripe payment is not completed"
                    )

                try:

                    activation = httpx.post(
                        f"{SUBSCRIPTION_SERVICE_URL}/subscriptions/internal/{payment.subscription_id}/activate",

                        headers={
                            "X-Internal-Token": INTERNAL_SERVICE_TOKEN
                        },

                        timeout=10
                    )

                    activation.raise_for_status()

                except httpx.HTTPError as e:

                    db.rollback()

                    print(
                        "SUBSCRIPTION ACTIVATION ERROR:",
                        str(e)
                    )

                    raise HTTPException(
                        status_code=503,
                        detail="Subscription activation failed. Webhook can be retried."
                    )

                payment.status = PaymentStatus.Succeeded

                payment.stripe_payment_intent_id = session.get(
                    "payment_intent"
                )

                # Prepare notification after successful activation.
                notification_data = {
                    "customer_id": payment.customer_id,
                    "title": "Payment Successful",
                    "message": (
                        f"Your payment of INR {payment.amount} "
                        "was successful. Your subscription is now active."
                    ),
                    "notification_type": "Payment"
                }

    # Save processed webhook event.
    db.add(
        ProcessedWebhook(
            stripe_event_id=event_id
        )
    )

    try:
        db.commit()

    except Exception as e:
        db.rollback()

        print("WEBHOOK DATABASE ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to save webhook event"
        )

    # Send notification only after database commit.
    if notification_data:

        try:
            notification_response = httpx.post(
                f"{NOTIFICATION_SERVICE_URL}/notifications/",
                json=notification_data,
                timeout=10
            )

            notification_response.raise_for_status()

            print("PAYMENT NOTIFICATION SENT SUCCESSFULLY")

        except httpx.HTTPError as e:

            # Payment is already successful.
            # Notification failure should not undo payment.
            print(
                "NOTIFICATION SERVICE ERROR:",
                str(e)
            )

    return {
        "message": "Webhook processed successfully"
    }


# --------------------------------
# Get My Payments
# --------------------------------

@router.get(
    "/",
    response_model=list[PaymentResponse]
)
def get_my_payments(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    payments = db.query(Payment).filter(
        Payment.customer_id == user["id"]
    ).order_by(
        Payment.created_at.desc()
    ).all()

    return payments


# --------------------------------
# Admin: Get All Payments
# --------------------------------

@router.get(
    "/admin/all",
    response_model=list[PaymentResponse]
)
def get_all_payments(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if user["role"] != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    payments = db.query(Payment).order_by(
        Payment.created_at.desc()
    ).all()

    return payments

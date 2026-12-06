import stripe

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    status,
)

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.payment import (
    Payment,
    PaymentStatus,
)

from app.models.registration import (
    Registration,
    RegistrationStatus,
)

from app.models.user import User
from app.models.workshop import Workshop

from app.schemas.payment import (
    CheckoutResponse,
    PaymentResponse,
)

from app.services.email import send_email


stripe.api_key = settings.STRIPE_SECRET_KEY


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


@router.post(
    "/create-checkout-session/{registration_id}",
    response_model=CheckoutResponse,
)
def create_checkout_session(
    registration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    registration = (
        db.query(Registration)
        .filter(
            Registration.id == registration_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found",
        )

    if (
        current_user.role.value != "admin"
        and registration.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only pay for your own registration",
        )

    if registration.status.value == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot pay for a cancelled registration",
        )

    if registration.status.value == "confirmed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is already confirmed",
        )

    workshop = (
        db.query(Workshop)
        .filter(
            Workshop.id == registration.workshop_id
        )
        .first()
    )

    if workshop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workshop not found",
        )

    existing_payment = (
        db.query(Payment)
        .filter(
            Payment.registration_id == registration.id
        )
        .first()
    )

    if (
        existing_payment
        and existing_payment.status == PaymentStatus.SUCCESS
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment already completed",
        )

    try:
        checkout_session = stripe.checkout.Session.create(
            mode="payment",
            line_items=[
                {
                    "price_data": {
                        "currency": "inr",
                        "product_data": {
                            "name": workshop.title,
                        },
                        "unit_amount": workshop.price * 100,
                    },
                    "quantity": 1,
                }
            ],
            metadata={
                "registration_id": str(
                    registration.id
                )
            },
            success_url=(
                "http://localhost:5173/"
                "payment-success"
            ),
            cancel_url=(
                "http://localhost:5173/"
                "payment-cancel"
            ),
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )

    if existing_payment:
        payment = existing_payment

        payment.stripe_session_id = (
            checkout_session.id
        )

        payment.amount = workshop.price
        payment.currency = "inr"
        payment.status = PaymentStatus.PENDING

    else:
        payment = Payment(
            registration_id=registration.id,
            stripe_session_id=checkout_session.id,
            amount=workshop.price,
            currency="inr",
            status=PaymentStatus.PENDING,
        )

        db.add(payment)

    db.commit()

    return {
        "checkout_url": checkout_session.url,
        "session_id": checkout_session.id,
    }


@router.post("/webhook")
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

    try:
        event = stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payload",
        )

    except stripe.error.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Stripe signature",
        )

    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]

        session_data = session.to_dict()

        metadata = session_data.get(
            "metadata",
            {},
        )

        registration_id = metadata.get(
            "registration_id"
        )

        if registration_id is None:
            return {
                "message": "Registration ID not found"
            }

        registration = (
            db.query(Registration)
            .filter(
                Registration.id == int(
                    registration_id
                )
            )
            .first()
        )

        if registration is None:
            return {
                "message": "Registration not found"
            }

        payment = (
            db.query(Payment)
            .filter(
                Payment.registration_id
                == registration.id
            )
            .first()
        )

        if payment is None:
            payment = Payment(
                registration_id=registration.id,
                amount=0,
                currency="inr",
                status=PaymentStatus.SUCCESS,
            )

            db.add(payment)

        payment.stripe_session_id = (
            session_data.get("id")
        )

        payment.stripe_payment_intent_id = (
            session_data.get("payment_intent")
        )

        payment.status = PaymentStatus.SUCCESS

        registration.status = (
            RegistrationStatus.CONFIRMED
        )

        db.commit()

        send_email(
            to_email=registration.user.email,
            subject="Workshop Registration Confirmed",
            body=(
                f"Hello {registration.user.name},\n\n"
                f"Your registration for "
                f"{registration.workshop.title} "
                f"has been confirmed successfully.\n\n"
                f"Workshop: {registration.workshop.title}\n"
                f"Speaker: {registration.workshop.speaker}\n"
                f"Date: {registration.workshop.date}\n"
                f"Start Time: {registration.workshop.start_time}\n"
                f"End Time: {registration.workshop.end_time}\n\n"
                f"Payment Status: Successful\n"
                f"Registration Status: Confirmed\n\n"
                f"Thank you."
            ),
        )

    return {
        "message": "Webhook received successfully"
    }


@router.get(
    "/{registration_id}",
    response_model=PaymentResponse,
)
def get_payment(
    registration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    registration = (
        db.query(Registration)
        .filter(
            Registration.id == registration_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found",
        )

    if (
        current_user.role.value != "admin"
        and registration.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own payment",
        )

    payment = (
        db.query(Payment)
        .filter(
            Payment.registration_id == registration_id
        )
        .first()
    )

    if payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )

    return payment
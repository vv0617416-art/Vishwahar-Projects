from fastapi import APIRouter, HTTPException
import stripe
import os

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

# CREATE PAYMENT INTENT
@router.post("/create-intent")
def payment_intent(amount: int):
    try:
        intent = stripe.PaymentIntent.create(
            amount=amount * 100,
            currency="inr"
        )

        return {
            "client_secret": intent.client_secret,
            "payment_intent_id": intent.id
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# CONFIRM PAYMENT
@router.post("/confirm")
def confirm_payment(payment_intent_id: str):
    try:
        payment = stripe.PaymentIntent.retrieve(
            payment_intent_id
        )

        return {
            "id": payment.id,
            "status": payment.status,
            "amount": payment.amount
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# GET PAYMENT DETAILS
@router.get("/{payment_id}")
def get_payment(payment_id: str):
    try:
        # Stripe Payment Intent ID must look like pi_xxxxx
        if not payment_id.startswith("pi_"):
            raise HTTPException(
                status_code=400,
                detail="Invalid Stripe Payment Intent ID. Expected format: pi_xxxxx"
            )

        payment = stripe.PaymentIntent.retrieve(
            payment_id
        )

        return {
            "id": payment.id,
            "status": payment.status,
            "amount": payment.amount,
            "currency": payment.currency,
            "created": payment.created
        }

    except stripe.error.InvalidRequestError:
        raise HTTPException(
            status_code=404,
            detail=f"Payment Intent '{payment_id}' not found in Stripe"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
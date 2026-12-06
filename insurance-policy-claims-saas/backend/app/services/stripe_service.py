import stripe

from app.core.config import settings


stripe.api_key = settings.STRIPE_SECRET_KEY


def create_payment_intent(
    amount: int,
    currency: str,
    metadata: dict
):
    payment_intent = stripe.PaymentIntent.create(
        amount=amount,
        currency=currency,
        metadata=metadata
    )

    return payment_intent


def get_payment_intent(payment_intent_id: str):
    return stripe.PaymentIntent.retrieve(
        payment_intent_id
    )
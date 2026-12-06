import stripe

from app.core.config import STRIPE_SECRET_KEY


stripe.api_key = STRIPE_SECRET_KEY


def create_payment_intent(amount: float):

    payment_intent = stripe.PaymentIntent.create(
        amount=int(amount * 100),
        currency="inr"
    )

    return payment_intent
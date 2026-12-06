import stripe
import os

from dotenv import load_dotenv

load_dotenv()

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

def create_payment_intent(amount: float):
    intent = stripe.PaymentIntent.create(
        amount=int(amount * 100),
        currency="inr"
    )
    return intent

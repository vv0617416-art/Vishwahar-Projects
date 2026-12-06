import os
import stripe
from dotenv import load_dotenv

load_dotenv()

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")


def create_payment(amount):
    payment = stripe.PaymentIntent.create(
        amount=int(float(amount) * 100),
        currency="inr",
        automatic_payment_methods={
            "enabled": True
        }
    )

    return payment
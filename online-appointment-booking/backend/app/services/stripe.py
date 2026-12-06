import stripe

from app.core.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


def create_checkout_session(
    amount: int,
    appointment_id: int,
    customer_email: str,
):
    session = stripe.checkout.Session.create(
        mode="payment",
        customer_email=customer_email,

        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": f"Appointment #{appointment_id}",
                    },
                    "unit_amount": amount,
                },
                "quantity": 1,
            }
        ],

        metadata={
            "appointment_id": str(appointment_id),
        },

        success_url=(
            "http://localhost:5173/appointments/"
            f"{appointment_id}?payment=success"
        ),

        cancel_url=(
            "http://localhost:5173/appointments/"
            f"{appointment_id}?payment=cancelled"
        ),
    )

    return session
import stripe

from app.core.config import settings


stripe.api_key = settings.STRIPE_SECRET_KEY


def create_checkout_session(
    order_id: int,
    amount: int,
    user_email: str,
):
    session = stripe.checkout.Session.create(
        mode="payment",
        customer_email=user_email,
        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": f"Restaurant Order #{order_id}",
                    },
                    "unit_amount": amount,
                },
                "quantity": 1,
            }
        ],
        metadata={
            "order_id": str(order_id),
        },
        success_url=(
            "http://localhost:5173/payment-success"
            "?session_id={CHECKOUT_SESSION_ID}"
        ),
        cancel_url=(
            "http://localhost:5173/payment-cancelled"
        ),
    )

    return session
import stripe

from app.core.config import settings


stripe.api_key = settings.STRIPE_SECRET_KEY


def create_checkout_session(
    expense_id: int,
    amount: int,
):
    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {
                        "name": f"Expense Reimbursement #{expense_id}",
                    },
                    "unit_amount": amount,
                },
                "quantity": 1,
            }
        ],
        metadata={
            "expense_id": str(expense_id),
        },
        success_url="http://localhost:5173/payment-success",
        cancel_url="http://localhost:5173/payment-cancel",
    )

    return session
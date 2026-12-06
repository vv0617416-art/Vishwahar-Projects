from decimal import Decimal

from pydantic import BaseModel


class CheckoutSessionResponse(BaseModel):
    payment_id: int
    order_id: int
    amount: Decimal
    status: str
    checkout_url: str

from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class PaymentCreate(BaseModel):
    order_id: int = Field(gt=0)


class PaymentResponse(BaseModel):
    id: int
    order_id: int
    customer_id: int
    amount: float
    payment_method: str
    status: str
    transaction_id: str
    stripe_session_id: str | None = None
    stripe_payment_intent_id: str | None = None
    checkout_url: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

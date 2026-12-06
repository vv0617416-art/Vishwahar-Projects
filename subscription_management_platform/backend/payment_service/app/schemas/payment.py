from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from app.models.payment import PaymentStatus


class PaymentCreate(BaseModel):
    subscription_id: int


class PaymentResponse(BaseModel):
    id: int
    subscription_id: int
    customer_id: int
    amount: Decimal
    currency: str
    stripe_session_id: str | None
    status: PaymentStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CheckoutResponse(BaseModel):
    payment_id: int
    checkout_url: str
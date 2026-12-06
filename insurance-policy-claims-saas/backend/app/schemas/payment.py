from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class PaymentCreate(BaseModel):
    policy_plan_id: int


class PaymentIntentResponse(BaseModel):
    payment_intent_id: str
    client_secret: str
    amount: Decimal
    currency: str
    status: str


class PremiumPaymentResponse(BaseModel):
    id: int
    policy_id: int
    amount: Decimal
    payment_date: datetime
    stripe_payment_id: str | None
    status: str

    class Config:
        from_attributes = True
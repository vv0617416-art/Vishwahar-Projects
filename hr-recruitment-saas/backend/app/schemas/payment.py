from pydantic import BaseModel, ConfigDict
from datetime import datetime
from decimal import Decimal
from typing import Optional


class PaymentIntentCreate(BaseModel):
    plan: str


class PaymentConfirm(BaseModel):
    payment_intent_id: str


class PaymentResponse(BaseModel):
    id: int
    organization_id: int
    subscription_id: int
    amount: Decimal
    currency: str
    stripe_payment_intent_id: Optional[str]
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
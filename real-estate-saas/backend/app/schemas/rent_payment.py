from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel



class PaymentCreate(BaseModel):
    lease_id: int
    amount: Decimal
    payment_type: str


class PaymentConfirm(BaseModel):
    payment_intent_id: str


class RefundRequest(BaseModel):
    payment_id: int
    reason: str


class PaymentResponse(BaseModel):
    id: int
    lease_id: int
    amount: Decimal
    payment_status: str
    stripe_payment_id: str | None
    payment_type: str
    payment_date: datetime
    created_at: datetime

    class Config:
        from_attributes = True
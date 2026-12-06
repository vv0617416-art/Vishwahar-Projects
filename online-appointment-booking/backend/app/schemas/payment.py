from decimal import Decimal
from datetime import datetime

from pydantic import BaseModel

from app.models.payment import PaymentStatus


class CheckoutSessionRequest(BaseModel):
    appointment_id: int


class CheckoutSessionResponse(BaseModel):
    checkout_url: str
    session_id: str
    payment_id: int


class PaymentResponse(BaseModel):
    id: int
    appointment_id: int
    stripe_session_id: str | None
    stripe_payment_intent_id: str | None
    amount: Decimal
    currency: str
    status: PaymentStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
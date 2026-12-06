from datetime import datetime

from pydantic import BaseModel, ConfigDict


class PaymentCreate(BaseModel):
    booking_id: int


class PaymentUpdate(BaseModel):
    status: str


class PaymentResponse(BaseModel):
    id: int
    booking_id: int
    stripe_payment_id: str
    amount: float
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
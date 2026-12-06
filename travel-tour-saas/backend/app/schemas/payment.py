from datetime import datetime
from pydantic import BaseModel


class PaymentCreate(BaseModel):
    booking_id: int
    amount: float
    payment_type: str


class PaymentResponse(BaseModel):
    id: int
    booking_id: int
    stripe_payment_id: str | None
    amount: float
    payment_type: str
    status: str
    paid_at: datetime | None

    class Config:
        from_attributes = True


class PaymentCreateResponse(BaseModel):
    message: str
    payment_id: int
    stripe_payment_id: str
    client_secret: str
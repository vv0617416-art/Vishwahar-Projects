from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RefundCreate(BaseModel):
    booking_id: int
    refund_amount: float


class RefundUpdate(BaseModel):
    refund_status: str


class RefundResponse(BaseModel):
    id: int
    booking_id: int
    stripe_refund_id: str | None
    refund_amount: float
    refund_status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
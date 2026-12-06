from datetime import datetime

from pydantic import BaseModel


class BookingCreate(BaseModel):
    event_id: int
    ticket_type_id: int
    total_amount: float


class BookingResponse(BaseModel):
    id: int
    customer_id: int
    event_id: int
    ticket_type_id: int
    total_amount: float
    payment_status: str
    booking_status: str
    created_at: datetime

    class Config:
        from_attributes = True
from pydantic import BaseModel, ConfigDict
from datetime import datetime


class BookingCreate(BaseModel):
    package_id: int
    travelers_count: int


class BookingUpdate(BaseModel):
    booking_status: str | None = None
    payment_status: str | None = None


class BookingResponse(BaseModel):
    id: int
    customer_id: int
    package_id: int
    travelers_count: int
    total_amount: float
    booking_status: str
    payment_status: str
    created_at: datetime
    

    model_config = ConfigDict(from_attributes=True)
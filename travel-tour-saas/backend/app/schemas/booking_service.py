from datetime import date
from pydantic import BaseModel


class BookingServiceCreate(BaseModel):
    booking_id: int
    vendor_id: int
    service_type: str
    service_date: date
    cost: float


class BookingServiceStatusUpdate(BaseModel):
    status: str


class BookingServiceResponse(BaseModel):
    id: int
    booking_id: int
    vendor_id: int
    service_type: str
    service_date: date
    cost: float
    status: str

    class Config:
        from_attributes = True
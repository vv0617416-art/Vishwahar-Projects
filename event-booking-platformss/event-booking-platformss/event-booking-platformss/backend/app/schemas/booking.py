from pydantic import BaseModel
from datetime import datetime


class BookingCreate(BaseModel):

    event_id: int
    quantity: int


class BookingResponse(BaseModel):

    id: int

    user_id: int

    event_id: int

    quantity: int

    total_price: int

    status: str

    booked_at: datetime
    

    class Config:
        from_attributes = True
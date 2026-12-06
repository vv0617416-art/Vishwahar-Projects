from pydantic import BaseModel


class BookingCreate(BaseModel):
    class_id: int


class BookingResponse(BaseModel):
    id: int
    class_id: int
    member_id: int
    booking_status: str
    booked_at: object

    class Config:
        from_attributes = True
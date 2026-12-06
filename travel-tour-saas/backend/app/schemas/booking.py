from pydantic import BaseModel


class BookingCreate(BaseModel):
    customer_id: int
    tour_package_id: int
    number_of_people: int


class BookingCancelRequest(BaseModel):
    reason: str | None = None


class BookingStatusUpdate(BaseModel):
    status: str


class BookingResponse(BaseModel):
    id: int
    customer_id: int
    tour_package_id: int
    number_of_people: int
    total_amount: float
    paid_amount: float
    remaining_amount: float
    booking_status: str

    class Config:
        from_attributes = True
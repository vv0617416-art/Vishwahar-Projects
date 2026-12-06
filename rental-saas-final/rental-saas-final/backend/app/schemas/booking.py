from pydantic import BaseModel

class BookingCreate(BaseModel):
    property_id: int


class BookingOut(BaseModel):
    id: int
    user_id: int
    property_id: int
    status: str

    class Config:
        orm_mode = True
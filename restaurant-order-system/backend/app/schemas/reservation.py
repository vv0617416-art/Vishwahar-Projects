from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class RestaurantTableCreate(BaseModel):
    table_number: int = Field(gt=0)
    capacity: int = Field(gt=0)


class RestaurantTableResponse(BaseModel):
    id: int
    table_number: int
    capacity: int
    is_available: bool
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


class ReservationCreate(BaseModel):
    table_id: int
    reservation_date: datetime
    number_of_guests: int = Field(gt=0)


class ReservationResponse(BaseModel):
    id: int
    user_id: int
    table_id: int
    reservation_date: datetime
    number_of_guests: int
    status: str
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
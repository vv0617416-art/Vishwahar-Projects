from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class BookingCreate(BaseModel):
    event_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class BookingResponse(BaseModel):
    id: int
    booking_reference: str
    user_id: int
    event_id: int
    quantity: int
    total_amount: Decimal
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
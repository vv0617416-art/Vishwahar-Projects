from pydantic import BaseModel, Field, ConfigDict
from datetime import date, time, datetime
from decimal import Decimal
from typing import Optional


class EventCreate(BaseModel):

    name: str = Field(min_length=3, max_length=150)

    description: str

    venue: str = Field(min_length=2, max_length=200)

    date: date

    time: time

    ticket_price: Decimal = Field(ge=0)

    total_tickets: int = Field(gt=0)


class EventUpdate(BaseModel):

    name: Optional[str] = None

    description: Optional[str] = None

    venue: Optional[str] = None

    date: Optional[date] = None

    time: Optional[time] = None

    ticket_price: Optional[Decimal] = Field(default=None, ge=0)

    total_tickets: Optional[int] = Field(default=None, gt=0)


class EventResponse(BaseModel):

    id: int

    name: str

    description: str

    venue: str

    date: date

    time: time

    ticket_price: Decimal

    total_tickets: int

    available_tickets: int

    status: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
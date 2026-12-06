from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class EventCreate(BaseModel):

    title: str
    description: Optional[str] = None
    location: str
    image: Optional[str] = None

    event_date: datetime

    total_tickets: int

    ticket_price: int
    



class EventUpdate(BaseModel):

    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    image: Optional[str] = None

    event_date: Optional[datetime] = None

    total_tickets: Optional[int] = None


class EventResponse(BaseModel):

    id: int
    title: str
    description: Optional[str]
    location: str
    image: Optional[str]

    event_date: datetime

    total_tickets: int
    available_tickets: int

    ticket_price: int

    class Config:
        from_attributes = True
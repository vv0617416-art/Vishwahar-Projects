from datetime import datetime

from pydantic import BaseModel


class EventCreate(BaseModel):
    organization_id: int
    title: str
    description: str
    venue: str
    event_date: datetime
    capacity: int
    banner_image: str | None = None
    status: str = "draft"


class EventResponse(BaseModel):
    id: int
    organization_id: int
    title: str
    description: str
    venue: str
    event_date: datetime
    capacity: int
    banner_image: str | None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
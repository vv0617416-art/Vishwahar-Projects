from datetime import datetime

from pydantic import BaseModel


class OrganizerSubscriptionCreate(BaseModel):
    organizer_id: int
    plan_id: int
    start_date: datetime
    end_date: datetime
    status: str = "active"


class OrganizerSubscriptionResponse(BaseModel):
    id: int
    organizer_id: int
    plan_id: int
    start_date: datetime
    end_date: datetime
    status: str
    created_at: datetime | None = None

    class Config:
        from_attributes = True
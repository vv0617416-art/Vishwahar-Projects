from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ActivityType = Literal["Call", "Meeting", "Email", "Follow-up"]
ActivityStatus = Literal["Pending", "Completed", "Cancelled"]


class ActivityCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    description: str | None = None

    activity_type: ActivityType
    status: ActivityStatus = "Pending"

    customer_id: int = Field(gt=0)
    deal_id: int | None = Field(default=None, gt=0)

    scheduled_at: datetime


class ActivityUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None

    activity_type: ActivityType | None = None
    status: ActivityStatus | None = None

    customer_id: int | None = Field(default=None, gt=0)
    deal_id: int | None = Field(default=None, gt=0)

    scheduled_at: datetime | None = None
    completed_at: datetime | None = None


class ActivityResponse(BaseModel):
    id: int
    title: str
    description: str | None
    activity_type: ActivityType
    status: ActivityStatus
    customer_id: int
    deal_id: int | None
    owner_id: int
    scheduled_at: datetime
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
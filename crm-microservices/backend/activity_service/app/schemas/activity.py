
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ActivityCreate(BaseModel):
    customer_id: int = Field(..., gt=0)
    activity_type: Literal["call", "email", "meeting"]
    subject: str = Field(..., min_length=2, max_length=150)
    description: str | None = None


class ActivityUpdate(BaseModel):
    activity_type: Literal["call", "email", "meeting"] | None = None
    subject: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None


class ActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    user_id: int
    activity_type: str
    subject: str
    description: str | None
    created_at: datetime
    updated_at: datetime

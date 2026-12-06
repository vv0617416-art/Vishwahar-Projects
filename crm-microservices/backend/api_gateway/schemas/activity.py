
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, ConfigDict, Field


class ActivityCreate(BaseModel):
    customer_id: int = Field(..., gt=0)
    activity_type: Literal["call", "email", "meeting"]
    subject: str = Field(..., min_length=2, max_length=150)
    description: Optional[str] = None


class ActivityUpdate(BaseModel):
    activity_type: Optional[Literal["call", "email", "meeting"]] = None
    subject: Optional[str] = Field(default=None, min_length=2, max_length=150)
    description: Optional[str] = None


class ActivityResponse(BaseModel):
    id: int
    customer_id: int
    user_id: int
    activity_type: str
    subject: str
    description: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

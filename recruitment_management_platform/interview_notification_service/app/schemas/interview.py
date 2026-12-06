from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class InterviewCreate(BaseModel):
    application_id: int = Field(gt=0)
    scheduled_at: datetime
    meeting_link: str | None = Field(default=None, max_length=500)


class InterviewReschedule(BaseModel):
    scheduled_at: datetime
    meeting_link: str | None = Field(default=None, max_length=500)


class InterviewResponse(BaseModel):
    id: int
    application_id: int
    candidate_id: int
    recruiter_id: int
    scheduled_at: datetime
    meeting_link: str | None
    status: Literal["Scheduled", "Rescheduled", "Cancelled"]

    model_config = {"from_attributes": True}
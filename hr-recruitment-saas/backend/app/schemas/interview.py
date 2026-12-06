from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class InterviewCreate(BaseModel):
    application_id: int
    interviewer_id: int
    interview_date: datetime
    meeting_link: Optional[str] = None


class InterviewUpdate(BaseModel):
    interview_date: Optional[datetime] = None
    meeting_link: Optional[str] = None
    status: Optional[str] = None


class InterviewResponse(BaseModel):
    id: int
    application_id: int
    interviewer_id: int
    interview_date: datetime
    meeting_link: Optional[str]
    calendar_event_id: Optional[str]
    status: str

    model_config = ConfigDict(from_attributes=True)
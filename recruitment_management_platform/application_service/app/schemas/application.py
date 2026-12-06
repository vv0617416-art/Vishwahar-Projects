from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


ApplicationStatus = Literal[
    "Applied",
    "Shortlisted",
    "Rejected",
    "Interview Scheduled",
    "Hired",
]


class ApplicationCreate(BaseModel):
    job_id: int = Field(gt=0)


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    status: str
    applied_at: datetime

    model_config = {"from_attributes": True}
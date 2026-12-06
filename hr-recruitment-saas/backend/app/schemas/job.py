from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class JobCreate(BaseModel):
    title: str
    description: str
    location: str
    salary_range: str
    employment_type: str


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None
    employment_type: Optional[str] = None
    status: Optional[str] = None


class JobResponse(BaseModel):
    id: int
    organization_id: int
    recruiter_id: int
    title: str
    description: str
    location: str
    salary_range: str
    employment_type: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
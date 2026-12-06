from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class JobApplicationCreate(BaseModel):
    job_id: int
    


class JobApplicationUpdate(BaseModel):
    status: Optional[str] = None


class JobApplicationResponse(BaseModel):
    id: int
    job_id: int
    candidate_id: int
    status: str
    applied_at: datetime

    model_config = ConfigDict(from_attributes=True)
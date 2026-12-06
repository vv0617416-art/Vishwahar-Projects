from pydantic import BaseModel
from datetime import datetime


class AssignmentCreate(BaseModel):
    course_id: int
    title: str
    description: str
    due_date: datetime


class AssignmentResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: str
    due_date: datetime
    created_at: datetime

    class Config:
        from_attributes = True
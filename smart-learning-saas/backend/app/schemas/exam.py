from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ExamCreate(BaseModel):
    course_id: int
    title: str
    description: Optional[str] = None
    duration: int
    total_marks: int
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None


class ExamUpdate(BaseModel):
    course_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[int] = None
    total_marks: Optional[int] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None


class ExamResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    duration: int
    total_marks: int
    start_time: Optional[datetime]
    end_time: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
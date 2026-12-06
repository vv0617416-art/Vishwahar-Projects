from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ResultCreate(BaseModel):
    student_id: int
    course_id: int
    quiz_score: float
    exam_score: float
    assignment_score: float


class ResultResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    quiz_score: float
    exam_score: float
    assignment_score: float
    total_score: float
    grade: str
    status: str
    published: bool
    published_at: Optional[datetime]

    class Config:
        from_attributes = True
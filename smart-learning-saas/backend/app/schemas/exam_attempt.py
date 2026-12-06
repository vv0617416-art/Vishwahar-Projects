from pydantic import BaseModel
from datetime import datetime


class ExamAttemptCreate(BaseModel):
    exam_id: int
    student_id: int


class ExamAttemptResponse(BaseModel):
    id: int
    exam_id: int
    student_id: int
    score: int
    total_marks: int
    percentage: float
    submitted_at: datetime

    class Config:
        from_attributes = True
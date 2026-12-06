

from pydantic import BaseModel


class ExamResultResponse(BaseModel):
    attempt_id: int
    exam_id: int
    student_id: int
    score: int
    total_marks: int
    percentage: float

    class Config:
        from_attributes = True
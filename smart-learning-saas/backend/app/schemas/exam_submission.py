from pydantic import BaseModel
from typing import Optional


class ExamSubmissionCreate(BaseModel):
    attempt_id: int
    question_id: int
    selected_answer: str


class ExamSubmissionUpdate(BaseModel):
    selected_answer: Optional[str] = None


class ExamSubmissionResponse(BaseModel):
    id: int
    attempt_id: int
    question_id: int
    selected_answer: str

    class Config:
        from_attributes = True
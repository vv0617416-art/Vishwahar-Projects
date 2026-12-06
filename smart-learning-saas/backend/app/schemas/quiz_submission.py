from pydantic import BaseModel


class QuizSubmissionCreate(BaseModel):
    attempt_id: int
    question_id: int
    selected_answer: str


class QuizSubmissionResponse(BaseModel):
    id: int
    attempt_id: int
    question_id: int
    selected_answer: str

    class Config:
        from_attributes = True
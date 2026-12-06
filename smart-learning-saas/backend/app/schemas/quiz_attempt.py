from pydantic import BaseModel
from typing import List


class AnswerItem(BaseModel):
    question_id: int
    selected_answer: str


class QuizSubmit(BaseModel):
    quiz_id: int
    answers: List[AnswerItem]


class QuizAttemptResponse(BaseModel):
    id: int
    quiz_id: int
    student_id: int
    score: int
    total_questions: int

    class Config:
        from_attributes = True
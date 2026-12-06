from pydantic import BaseModel


class QuizCreate(BaseModel):
    lesson_id: int
    title: str


class QuizResponse(BaseModel):
    id: int
    lesson_id: int
    title: str

    class Config:
        from_attributes = True
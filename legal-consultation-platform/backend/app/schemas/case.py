from pydantic import BaseModel


class CaseCreate(BaseModel):
    consultation_id: int
    title: str
    description: str


class CaseStatusUpdate(BaseModel):
    status: str
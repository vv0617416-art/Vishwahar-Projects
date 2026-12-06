from pydantic import BaseModel


class WorkoutPlanCreate(BaseModel):
    member_id: int
    title: str
    description: str | None = None
    document_url: str | None = None


class WorkoutPlanResponse(BaseModel):
    id: int
    trainer_id: int
    member_id: int
    title: str
    description: str | None
    document_url: str | None

    class Config:
        from_attributes = True
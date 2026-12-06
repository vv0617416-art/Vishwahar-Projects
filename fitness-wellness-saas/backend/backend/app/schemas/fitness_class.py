from pydantic import BaseModel
from datetime import datetime


class FitnessClassCreate(BaseModel):
    trainer_id: int
    class_name: str
    description: str | None = None
    capacity: int
    start_time: datetime
    end_time: datetime
    status: str = "Active"


class FitnessClassResponse(BaseModel):
    id: int
    studio_id: int
    trainer_id: int
    class_name: str
    description: str | None
    capacity: int
    start_time: datetime
    end_time: datetime
    status: str

    class Config:
        from_attributes = True
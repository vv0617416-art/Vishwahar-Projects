from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class CommentCreate(BaseModel):
    project_id: int
    task_id: Optional[int] = None
    content: str
    visibility: str = "Public"


class CommentUpdate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    project_id: int
    task_id: Optional[int]
    user_id: int
    content: str
    visibility: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
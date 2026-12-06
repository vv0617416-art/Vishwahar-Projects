from pydantic import BaseModel, ConfigDict
from datetime import datetime


class DiscussionCreate(BaseModel):
    project_id: int
    title: str
    content: str
    visibility: str = "Private"


class DiscussionUpdate(BaseModel):
    title: str
    content: str


class DiscussionResponse(BaseModel):
    id: int
    project_id: int
    title: str
    content: str
    created_by: int
    visibility: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
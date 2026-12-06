from pydantic import BaseModel
from datetime import datetime


class AnnouncementCreate(BaseModel):
    organization_id: int
    title: str
    message: str


class AnnouncementUpdate(BaseModel):
    title: str
    message: str


class AnnouncementResponse(BaseModel):
    id: int
    organization_id: int
    title: str
    message: str
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class LessonCreate(BaseModel):
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    order: Optional[int] = 0
    is_free: Optional[bool] = False


class LessonUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    video_url: Optional[str] = None
    order: Optional[int] = None
    is_free: Optional[bool] = None


class LessonOut(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    video_url: Optional[str]
    order: int
    is_free: bool
    created_at: datetime

    model_config = {"from_attributes": True}

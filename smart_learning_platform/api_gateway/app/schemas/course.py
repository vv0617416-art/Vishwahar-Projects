
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    description: str
    category: str
    duration: int = Field(gt=0)


class CourseUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=150
    )

    description: Optional[str] = None
    category: Optional[str] = None

    duration: Optional[int] = Field(
        default=None,
        gt=0
    )


class CourseResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    duration: int
    instructor_id: int
    is_published: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CourseSummaryResponse(BaseModel):
    total_courses: int
    published_courses: int
    unpublished_courses: int


class CourseDeleteResponse(BaseModel):
    message: str

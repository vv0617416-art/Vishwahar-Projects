from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    department: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=150)
    experience_level: str = Field(min_length=1, max_length=100)
    required_skills: list[str] = Field(min_length=1)
    description: str = Field(min_length=10)


class JobUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    department: str | None = Field(default=None, min_length=2, max_length=100)
    location: str | None = Field(default=None, min_length=2, max_length=150)
    experience_level: str | None = Field(default=None, max_length=100)
    required_skills: list[str] | None = None
    description: str | None = Field(default=None, min_length=10)


class JobStatusUpdate(BaseModel):
    status: Literal["Published", "Closed"]


class JobResponse(BaseModel):
    id: int
    title: str
    department: str
    location: str
    experience_level: str
    required_skills: list[str]
    description: str
    status: str
    recruiter_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
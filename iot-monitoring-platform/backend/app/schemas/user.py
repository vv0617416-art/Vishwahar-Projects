from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


UserRole = Literal["Admin", "Operator", "Viewer"]


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str 
    role: UserRole = "Viewer"
    organization_id: int = Field(gt=0)


class UserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    role: UserRole | None = None
    is_active: bool | None = None
    organization_id: int | None = Field(default=None, gt=0)


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: UserRole
    organization_id: int | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

from pydantic import BaseModel, EmailStr, ConfigDict, Field
from typing import Literal
from datetime import datetime


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str
    role: Literal["Student", "Instructor", "Admin"]


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class UserSummaryResponse(BaseModel):
    total_users: int
    total_students: int
    total_instructors: int

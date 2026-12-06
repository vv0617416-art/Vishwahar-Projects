from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional

from app.models.user import UserRole


class UserRegister(BaseModel):
    full_name: str = Field(min_length=3, max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    password: str 


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class DoctorAccountCreate(BaseModel):
    full_name: str = Field(min_length=3, max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    password: str 


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str]
    role: UserRole
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
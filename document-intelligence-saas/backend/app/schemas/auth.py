from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str 
    role: Literal["admin", "member"]


class LoginRequest(BaseModel):
    email: EmailStr
    password: str 


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
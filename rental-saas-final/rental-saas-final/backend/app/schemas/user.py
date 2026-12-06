from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=50)
    role: Optional[str] = "tenant"  # "tenant" or "admin"
    name: Optional[str] = None  # tenant registration-ல பயன்படும்


class UserLogin(BaseModel):
    email: EmailStr
    password: str

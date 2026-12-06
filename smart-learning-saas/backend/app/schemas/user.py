from pydantic import BaseModel, EmailStr
from typing import Optional



class UserCreate(BaseModel):
    organization_id: int
    full_name: str
    email: EmailStr
    password: str
    role: str
    profile_image: Optional[str] = None



class UserUpdate(BaseModel):
    organization_id: Optional[int] = None
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[str] = None
    profile_image: Optional[str] = None



class UserResponse(BaseModel):
    id: int
    organization_id: int
    full_name: str
    email: EmailStr
    role: str
    profile_image: Optional[str] = None

    class Config:
        from_attributes = True
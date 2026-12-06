from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProfileCreate(BaseModel):

    full_name: str = Field(..., min_length=2, max_length=100)

    phone: Optional[str] = Field(None, max_length=15)

    profile_type: str


class ProfileUpdate(BaseModel):

    full_name: Optional[str] = Field(None, min_length=2, max_length=100)

    phone: Optional[str] = Field(None, max_length=15)


class ProfileResponse(BaseModel):

    id: int

    user_id: int

    full_name: str

    phone: Optional[str]

    profile_type: str

    created_at: Optional[datetime]

    class Config:
        from_attributes = True
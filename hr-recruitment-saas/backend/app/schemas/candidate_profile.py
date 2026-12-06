from pydantic import BaseModel, ConfigDict
from typing import Optional


class CandidateProfileCreate(BaseModel):
    user_id: int
    phone: str
    experience: str
    skills: str


class CandidateProfileUpdate(BaseModel):
    phone: Optional[str] = None
    experience: Optional[str] = None
    skills: Optional[str] = None
    resume_url: Optional[str] = None


class CandidateProfileResponse(BaseModel):
    id: int
    user_id: int
    phone: str
    experience: str
    skills: str
    resume_url: Optional[str]

    model_config = ConfigDict(
        from_attributes=True
    )
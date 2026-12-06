from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


# AUTH SCHEMAS

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Literal["Candidate", "Recruiter"] = "Candidate"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# JOB SCHEMAS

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


# APPLICATION SCHEMAS

ApplicationStatus = Literal[
    "Applied",
    "Shortlisted",
    "Rejected",
    "Interview Scheduled",
    "Hired",
]


class ApplicationCreate(BaseModel):
    job_id: int = Field(gt=0)


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    status: str
    applied_at: datetime


# PROFILE SCHEMAS

class ProfileUpdate(BaseModel):
    skills: list[str] = Field(default_factory=list)
    experience_years: float = Field(default=0, ge=0)
    resume_reference: str | None = Field(default=None, max_length=500)


class ProfileResponse(ProfileUpdate):
    id: int
    candidate_id: int


# MATCHING SCHEMA

class MatchResponse(BaseModel):
    candidate_id: int
    job_id: int
    match_percentage: float
    matching_skills: list[str]
    missing_skills: list[str]


# INTERVIEW SCHEMAS

class InterviewCreate(BaseModel):
    application_id: int = Field(gt=0)
    scheduled_at: datetime
    meeting_link: str | None = Field(default=None, max_length=500)


class InterviewReschedule(BaseModel):
    scheduled_at: datetime
    meeting_link: str | None = Field(default=None, max_length=500)


class InterviewResponse(BaseModel):
    id: int
    application_id: int
    candidate_id: int
    recruiter_id: int
    scheduled_at: datetime
    meeting_link: str | None
    status: Literal["Scheduled", "Rescheduled", "Cancelled"]


# NOTIFICATION SCHEMA

class NotificationResponse(BaseModel):
    id: int
    candidate_id: int
    interview_id: int | None
    message: str
    is_read: bool
    created_at: datetime
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ── Course ──────────────────────────────────────────────
class CourseCreate(BaseModel):
    title: str
    description: Optional[str] = None
    price: Optional[int] = 0
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[int] = None
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None


class CourseOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    price: int
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None
    created_by: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Enrollment ───────────────────────────────────────────
class EnrollmentOut(BaseModel):
    id: int
    user_id: int
    course_id: int
    enrolled_at: datetime

    model_config = {"from_attributes": True}


class EnrollmentWithCourse(BaseModel):
    id: int
    course_id: int
    enrolled_at: datetime
    course: CourseOut

    model_config = {"from_attributes": True}


# ── Subscription ─────────────────────────────────────────
class SubscriptionOut(BaseModel):
    id: int
    user_id: int
    plan: str
    status: str
    stripe_subscription_id: Optional[str]
    current_period_end: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}

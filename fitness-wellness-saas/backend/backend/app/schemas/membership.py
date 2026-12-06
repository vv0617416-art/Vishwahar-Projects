from pydantic import BaseModel
from datetime import date


class MembershipPlanCreate(BaseModel):
    name: str
    price: float
    duration_days: int
    max_class_bookings: int
    status: str = "Active"


class MembershipPlanResponse(BaseModel):
    id: int
    studio_id: int
    name: str
    price: float
    duration_days: int
    max_class_bookings: int
    status: str

    class Config:
        from_attributes = True


class MembershipCreate(BaseModel):
    member_id: int
    plan_id: int
    start_date: date
    expiry_date: date
    status: str = "Active"


class MembershipResponse(BaseModel):
    id: int
    member_id: int
    plan_id: int
    stripe_subscription_id: str | None
    start_date: date
    expiry_date: date
    status: str

    class Config:
        from_attributes = True
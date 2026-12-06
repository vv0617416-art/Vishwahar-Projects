from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_members: int
    active_memberships: int
    total_trainers: int
    total_classes: int
    total_bookings: int
    total_attendance: int
    monthly_revenue: float
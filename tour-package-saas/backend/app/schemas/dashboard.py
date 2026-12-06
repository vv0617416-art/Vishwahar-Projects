from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_users: int
    total_packages: int
    total_bookings: int
    total_travelers: int
    total_payments: int
    total_refunds: int
    total_guides: int

class RevenueResponse(BaseModel):
    total_revenue: float
    total_refunds: float
    net_revenue: float

class BookingReportResponse(BaseModel):
    total_bookings: int
    confirmed_bookings: int
    cancelled_bookings: int


class PackageReportResponse(BaseModel):
    package_id: int
    package_title: str
    total_bookings: int
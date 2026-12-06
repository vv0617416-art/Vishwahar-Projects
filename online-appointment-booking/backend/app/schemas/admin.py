from decimal import Decimal
from datetime import date, time, datetime

from pydantic import BaseModel


class AdminDashboardResponse(BaseModel):
    total_services: int
    total_appointments: int
    completed_appointments: int
    cancelled_appointments: int
    total_revenue: Decimal


class AdminAppointmentResponse(BaseModel):
    id: int
    customer_id: int
    customer_name: str
    customer_email: str
    service_id: int
    service_name: str
    appointment_date: date
    start_time: time
    end_time: time
    status: str
    notes: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class AdminAppointmentListResponse(BaseModel):
    items: list[AdminAppointmentResponse]
    page: int
    limit: int
    total: int
    total_pages: int



class AdminPaymentResponse(BaseModel):
    id: int
    appointment_id: int
    customer_name: str
    customer_email: str
    service_name: str
    amount: Decimal
    currency: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class AdminPaymentListResponse(BaseModel):
    items: list[AdminPaymentResponse]
    page: int
    limit: int
    total: int
    total_pages: int
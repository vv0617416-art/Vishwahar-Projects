from datetime import date, time, datetime

from pydantic import BaseModel, Field

from app.models.appointment import AppointmentStatus


class AppointmentCreate(BaseModel):
    service_id: int
    slot_id: int
    notes: str | None = Field(
        default=None,
        max_length=500,
    )


class AppointmentResponse(BaseModel):
    id: int
    customer_id: int
    service_id: int
    slot_id: int
    status: AppointmentStatus
    notes: str | None
    created_at: datetime
    updated_at: datetime

    # Additional appointment details
    service_name: str
    appointment_date: date
    start_time: time
    end_time: time

    class Config:
        from_attributes = True


class AppointmentListResponse(BaseModel):
    items: list[AppointmentResponse]
    page: int
    limit: int
    total: int
    total_pages: int


class AvailableSlotResponse(BaseModel):
    id: int
    service_id: int
    date: date
    start_time: time
    end_time: time
    status: str

    class Config:
        from_attributes = True
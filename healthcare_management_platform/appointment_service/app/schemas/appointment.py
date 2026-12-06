from datetime import date, time, datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict, model_validator

from app.models.appointment import AppointmentStatus


class AppointmentCreate(BaseModel):
    doctor_id: int = Field(gt=0)
    appointment_date: date
    appointment_time: time
    reason: str = Field(min_length=5, max_length=1000)

    @model_validator(mode="after")
    def validate_appointment_date(self):
        if self.appointment_date < date.today():
            raise ValueError("Appointment date cannot be in the past")

        return self


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
    doctor_notes: Optional[str] = Field(default=None, max_length=2000)


class AppointmentResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: time
    reason: str
    status: AppointmentStatus
    doctor_notes: Optional[str]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
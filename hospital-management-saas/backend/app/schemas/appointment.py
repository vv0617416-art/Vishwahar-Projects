from datetime import date
from pydantic import BaseModel


class AppointmentCreate(BaseModel):
    hospital_id: int
    patient_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: str
    status: str


class AppointmentBook(BaseModel):
    hospital_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: str


class AppointmentUpdate(BaseModel):
    doctor_id: int
    appointment_date: date
    appointment_time: str
    status: str


class AppointmentResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: str
    status: str

    class Config:
        from_attributes = True
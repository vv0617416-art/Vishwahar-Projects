from pydantic import BaseModel
from datetime import datetime


class ServiceAppointmentCreate(BaseModel):
    vehicle_id: int
    customer_id: int
    appointment_date: datetime
    service_type: str


class ServiceAppointmentUpdate(BaseModel):
    vehicle_id: int
    customer_id: int
    appointment_date: datetime
    service_type: str
    status: str


class ServiceAppointmentResponse(BaseModel):
    id: int
    vehicle_id: int
    customer_id: int
    appointment_date: datetime
    service_type: str
    status: str

    class Config:
        from_attributes = True
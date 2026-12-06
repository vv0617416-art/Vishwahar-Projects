from datetime import date, time

from pydantic import BaseModel, Field


class AvailabilitySlotCreate(BaseModel):
    service_id: int
    date: date
    start_time: time
    end_time: time


class AvailabilitySlotResponse(BaseModel):
    id: int
    service_id: int
    date: date
    start_time: time
    end_time: time
    status: str

    class Config:
        from_attributes = True
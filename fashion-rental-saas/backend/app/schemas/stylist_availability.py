from pydantic import BaseModel
from datetime import date, time

class AvailabilityCreate(BaseModel):
    available_date: date
    available_time: time
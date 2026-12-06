from pydantic import BaseModel
from datetime import date, time

class ConsultationCreate(BaseModel):
    stylist_id: int
    booking_date: date
    booking_time: time
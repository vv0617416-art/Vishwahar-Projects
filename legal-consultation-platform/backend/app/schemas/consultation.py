from pydantic import BaseModel
from datetime import datetime


class ConsultationCreate(BaseModel):
    lawyer_id: int
    appointment_date: datetime
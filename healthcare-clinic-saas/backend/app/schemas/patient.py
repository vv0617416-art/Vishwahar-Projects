from pydantic import BaseModel
from datetime import date


class PatientCreate(BaseModel):
    user_id: int
    date_of_birth: date
    phone: str
    address: str


class PatientResponse(BaseModel):
    id: int
    user_id: int
    date_of_birth: date
    phone: str
    address: str

    class Config:
        from_attributes = True
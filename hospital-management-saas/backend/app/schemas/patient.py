from datetime import date

from pydantic import BaseModel


class PatientCreate(BaseModel):
    hospital_id: int
    full_name: str
    age: int
    gender: str
    phone: str
    email: str
    address: str
    date_of_birth: date


class PatientUpdate(BaseModel):
    full_name: str
    age: int
    gender: str
    phone: str
    email: str
    address: str
    date_of_birth: date


class PatientResponse(BaseModel):
    id: int
    hospital_id: int
    full_name: str
    age: int
    gender: str
    phone: str
    email: str
    address: str
    date_of_birth: date

    class Config:
        from_attributes = True
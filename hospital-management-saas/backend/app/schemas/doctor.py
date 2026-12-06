from pydantic import BaseModel


class DoctorCreate(BaseModel):
    hospital_id: int
    department_id: int
    full_name: str
    specialization: str
    phone: str
    email: str


class DoctorUpdate(BaseModel):
    full_name: str
    specialization: str
    phone: str
    email: str

class DoctorResponse(BaseModel):
    id: int
    hospital_id: int
    department_id: int
    full_name: str
    specialization: str
    phone: str
    email: str

    class Config:
        from_attributes = True
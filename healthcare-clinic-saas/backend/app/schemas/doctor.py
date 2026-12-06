from pydantic import BaseModel


class DoctorCreate(BaseModel):
    user_id: int
    specialization: str
    experience_years: int
    consultation_fee: float


class DoctorResponse(BaseModel):
    id: int
    user_id: int
    specialization: str
    experience_years: int
    consultation_fee: float

    class Config:
        from_attributes = True
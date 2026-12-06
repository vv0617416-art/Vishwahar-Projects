from pydantic import BaseModel


class LawyerProfileCreate(BaseModel):
    specialization: str
    experience: int
    consultation_fee: int
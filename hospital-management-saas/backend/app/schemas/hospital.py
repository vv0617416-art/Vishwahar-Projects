from pydantic import BaseModel


class HospitalCreate(BaseModel):
    hospital_name: str
    address: str
    subscription_plan: str


class HospitalResponse(BaseModel):
    id: int
    hospital_name: str
    address: str
    subscription_plan: str

    class Config:
        from_attributes = True
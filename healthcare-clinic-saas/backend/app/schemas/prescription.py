from pydantic import BaseModel


class PrescriptionCreate(BaseModel):
    appointment_id: int
    medicine_name: str
    dosage: str
    instructions: str


class PrescriptionResponse(BaseModel):
    id: int
    appointment_id: int
    medicine_name: str
    dosage: str
    instructions: str

    class Config:
        from_attributes = True
from pydantic import BaseModel


class PrescriptionCreate(BaseModel):
    hospital_id: int
    patient_id: int
    doctor_id: int
    medicine_name: str
    dosage: str
    instructions: str


class PrescriptionUpdate(BaseModel):
    medicine_name: str
    dosage: str
    instructions: str


class PrescriptionResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    doctor_id: int
    medicine_name: str
    dosage: str
    instructions: str

    class Config:
        from_attributes = True
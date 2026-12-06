from pydantic import BaseModel


class MedicalRecordCreate(BaseModel):
    hospital_id: int
    patient_id: int
    doctor_id: int
    diagnosis: str
    treatment: str
    notes: str


class MedicalRecordUpdate(BaseModel):
    diagnosis: str
    treatment: str
    notes: str


class MedicalRecordResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    doctor_id: int
    diagnosis: str
    treatment: str
    notes: str

    class Config:
        from_attributes = True
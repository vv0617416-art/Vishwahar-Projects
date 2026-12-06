from datetime import datetime

from pydantic import BaseModel


class MedicineDispenseCreate(BaseModel):
    hospital_id: int
    patient_id: int
    prescription_id: int
    medicine_id: int
    quantity: int


class MedicineDispenseResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    prescription_id: int
    medicine_id: int
    quantity: int
    dispensed_by: int
    dispensed_at: datetime

    class Config:
        from_attributes = True
from pydantic import BaseModel


class InvoiceCreate(BaseModel):
    hospital_id: int
    patient_id: int
    total_amount: float
    payment_status: str


class InvoiceUpdate(BaseModel):
    total_amount: float
    payment_status: str


class InvoiceResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    total_amount: float
    payment_status: str

    class Config:
        from_attributes = True
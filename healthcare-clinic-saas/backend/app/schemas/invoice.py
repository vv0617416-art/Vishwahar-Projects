from pydantic import BaseModel


class InvoiceCreate(BaseModel):
    appointment_id: int


class InvoiceResponse(BaseModel):
    id: int
    patient_id: int
    appointment_id: int
    amount: float
    payment_status: str

    class Config:
        from_attributes = True
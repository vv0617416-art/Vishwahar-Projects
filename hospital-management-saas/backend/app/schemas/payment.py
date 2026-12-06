from pydantic import BaseModel


# ==========================
# Create Payment
# ==========================

class PaymentCreate(BaseModel):
    hospital_id: int
    invoice_id: int
    amount: float


# ==========================
# Payment Intent Response
# ==========================

class PaymentResponse(BaseModel):
    id: int
    client_secret: str
    payment_intent_id: str




class PaymentStatusResponse(BaseModel):
    id: int
    hospital_id: int
    invoice_id: int
    amount: float
    payment_intent_id: str
    payment_status: str

    class Config:
        from_attributes = True
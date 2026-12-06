from pydantic import BaseModel


class PaymentCreate(BaseModel):
    invoice_id: int
    amount: float


class PaymentUpdate(BaseModel):
    stripe_payment_id: str
    amount: float
    status: str




class PaymentIntentCreate(BaseModel):
    invoice_id: int


class PaymentConfirm(BaseModel):
    invoice_id: int
    payment_intent_id: str


class PaymentResponse(BaseModel):
    id: int
    invoice_id: int
    stripe_payment_id: str | None = None
    amount: float
    status: str

    class Config:
        from_attributes = True
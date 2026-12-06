from pydantic import BaseModel


class PaymentCreate(BaseModel):
    invoice_id: int
    payment_type: str


class CheckoutRequest(BaseModel):
    invoice_id: int


class PaymentResponse(BaseModel):
    id: int
    invoice_id: int
    amount: float
    payment_type: str
    status: str
    reference_id: str

    class Config:
        from_attributes = True
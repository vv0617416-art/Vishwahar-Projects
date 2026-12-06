from pydantic import BaseModel


class PaymentCreate(BaseModel):
    booking_id: int


class PaymentResponse(BaseModel):
    client_secret: str
    payment_intent_id: str


class PaymentStatusResponse(BaseModel):
    id: int
    booking_id: int
    stripe_payment_id: str
    amount: float
    payment_status: str

class PaymentConfirm(BaseModel):
    payment_intent_id: str
    
    class Config:
        from_attributes = True
from pydantic import BaseModel

class PaymentCreate(BaseModel):
    lease_id: int
    amount: int

class PaymentOut(BaseModel):
    id: int
    lease_id: int
    user_id: int
    amount: int
    status: str

    class Config:
        from_attributes = True
from pydantic import BaseModel

class RentalPaymentRequest(BaseModel):
    product_id: int
    rental_start_date: str
    rental_end_date: str

class PaymentCreate(BaseModel):
    amount: float
    reference_id: str
    payment_type: str
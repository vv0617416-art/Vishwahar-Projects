from pydantic import BaseModel
from datetime import datetime



class PaymentCreate(BaseModel):
    course_id: int
    amount: float
    payment_method: str


class StripePaymentCreate(BaseModel):
    course_id: int



class PaymentConfirm(BaseModel):
    payment_intent_id: str



class PaymentUpdate(BaseModel):
    payment_status: str



class PaymentResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    amount: float
    payment_method: str
    payment_status: str
    transaction_id: str | None
    created_at: datetime

    class Config:
        from_attributes = True



class CoursePaymentInfo(BaseModel):
    id: int
    title: str
    description: str
    price: float



class StripePaymentResponse(BaseModel):
    client_secret: str
    publishable_key: str
    course: CoursePaymentInfo
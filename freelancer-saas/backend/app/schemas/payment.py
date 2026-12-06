from pydantic import BaseModel


class PaymentCreate(BaseModel):
    milestone_id: int
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field




class PaymentCreate(BaseModel):
    sales_order_id: int

    amount: Decimal = Field(
        gt=0
    )




class PaymentUpdate(BaseModel):
    stripe_payment_id: str | None = None

    payment_status: str | None = Field(
        default=None,
        pattern="^(Pending|Paid|Failed)$"
    )



class PaymentResponse(BaseModel):
    id: int

    organization_id: int

    sales_order_id: int

    stripe_payment_id: str | None

    amount: Decimal

    payment_status: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)




class PaymentIntentResponse(BaseModel):
    payment: PaymentResponse
    client_secret: str




class PaymentSuccessResponse(BaseModel):
    message: str
    payment: PaymentResponse



class PaymentFailedResponse(BaseModel):
    message: str
    payment: PaymentResponse
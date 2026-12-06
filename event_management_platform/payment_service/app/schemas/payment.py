from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict

from app.models.payment import PaymentStatus


class PaymentCreate(BaseModel):

    booking_id: int = Field(gt=0)

    payment_method: str = Field(
        min_length=2,
        max_length=50
    )

    simulate_success: bool = True


class PaymentResponse(BaseModel):

    id: int

    booking_id: int

    user_id: int

    amount: Decimal

    payment_method: str

    status: PaymentStatus

    transaction_reference: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
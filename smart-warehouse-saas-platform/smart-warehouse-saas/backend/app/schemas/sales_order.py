from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field




class SalesOrderCreate(BaseModel):
    customer_name: str = Field(
        min_length=2,
        max_length=150
    )

    warehouse_id: int

    total_amount: Decimal = Field(
        gt=0
    )



class SalesOrderUpdate(BaseModel):
    customer_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    warehouse_id: int | None = None

    total_amount: Decimal | None = Field(
        default=None,
        gt=0
    )

    payment_status: str | None = Field(
        default=None,
        pattern="^(Pending|Paid|Failed)$"
    )

    order_status: str | None = Field(
        default=None,
        pattern="^(Pending|Processing|Completed|Cancelled)$"
    )




class SalesOrderComplete(BaseModel):
    product_id: int

    quantity: int = Field(
        gt=0
    )




class SalesOrderPayment(BaseModel):
    payment_method: str = Field(
        pattern="^(Cash|Card|UPI|Stripe)$"
    )



class SalesOrderResponse(BaseModel):
    id: int
    organization_id: int
    warehouse_id: int

    customer_name: str

    total_amount: Decimal

    payment_status: str
    order_status: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
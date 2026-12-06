from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field




class PurchaseOrderCreate(BaseModel):
    supplier_id: int
    warehouse_id: int

    total_amount: Decimal = Field(
        gt=0
    )

    expected_delivery_date: datetime | None = None




class PurchaseOrderUpdate(BaseModel):
    supplier_id: int | None = None

    warehouse_id: int | None = None

    total_amount: Decimal | None = Field(
        default=None,
        gt=0
    )

    status: str | None = Field(
        default=None,
        pattern="^(Draft|Sent|Confirmed|Delivered|Cancelled)$"
    )

    expected_delivery_date: datetime | None = None




class PurchaseOrderConfirm(BaseModel):
    product_id: int

    quantity: int = Field(
        gt=0
    )




class PurchaseOrderResponse(BaseModel):
    id: int
    organization_id: int
    supplier_id: int
    warehouse_id: int

    total_amount: Decimal
    status: str

    expected_delivery_date: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
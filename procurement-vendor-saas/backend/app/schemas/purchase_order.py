
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PurchaseOrderCreate(BaseModel):
    quotation_id: int = Field(gt=0)


class PurchaseOrderDecision(BaseModel):
    decision: Literal["APPROVED", "REJECTED"]
    approval_comments: str | None = None


class PurchaseOrderDeliveryUpdate(BaseModel):
    delivery_status: Literal["DISPATCHED", "DELIVERED"]


class PurchaseOrderItemResponse(BaseModel):
    id: int
    rfq_item_id: int
    item_name: str
    quantity: Decimal
    unit: str
    unit_price: Decimal
    tax_rate: Decimal
    subtotal: Decimal
    tax_amount: Decimal
    total_amount: Decimal

    model_config = ConfigDict(from_attributes=True)


class PurchaseOrderResponse(BaseModel):
    id: int
    po_number: str
    rfq_id: int
    quotation_id: int
    vendor_id: int
    created_by: int
    approved_by: int | None
    subtotal: Decimal
    tax_amount: Decimal
    grand_total: Decimal
    status: str
    approval_comments: str | None

    delivery_status: str = "NOT_DISPATCHED"
    dispatched_at: datetime | None = None
    delivered_at: datetime | None = None

    created_at: datetime
    updated_at: datetime

    items: list[PurchaseOrderItemResponse] = Field(
        default_factory=list
    )

    model_config = ConfigDict(from_attributes=True)

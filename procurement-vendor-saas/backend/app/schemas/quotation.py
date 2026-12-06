
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class QuotationItemCreate(BaseModel):
    rfq_item_id: int = Field(gt=0)
    unit_price: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    tax_rate: Decimal = Field(ge=0, le=100, max_digits=5, decimal_places=2)


class QuotationCreate(BaseModel):
    delivery_days: int = Field(gt=0)
    valid_until: datetime
    document_url: str | None = Field(default=None, max_length=500)
    comments: str | None = None
    items: list[QuotationItemCreate] = Field(min_length=1)


class QuotationItemResponse(BaseModel):
    id: int
    rfq_item_id: int
    unit_price: Decimal
    tax_rate: Decimal

    model_config = ConfigDict(from_attributes=True)


class QuotationResponse(BaseModel):
    id: int
    rfq_id: int
    vendor_id: int
    delivery_days: int
    valid_until: datetime
    document_url: str | None
    status: str
    comments: str | None
    created_at: datetime
    items: list[QuotationItemResponse]

    model_config = ConfigDict(from_attributes=True)

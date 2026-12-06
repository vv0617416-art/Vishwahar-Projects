
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class RFQItemCreate(BaseModel):
    item_name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    quantity: Decimal = Field(gt=0)
    unit: str = Field(min_length=1, max_length=30)


class RFQCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
    department_id: int | None = None
    submission_deadline: datetime
    required_delivery_date: datetime | None = None
    terms_and_conditions: str | None = None
    items: list[RFQItemCreate] = Field(min_length=1)


class RFQItemResponse(BaseModel):
    id: int
    item_name: str
    description: str | None
    quantity: Decimal
    unit: str

    model_config = ConfigDict(from_attributes=True)


class RFQResponse(BaseModel):
    id: int
    rfq_number: str
    title: str
    description: str | None
    department_id: int | None
    created_by: int
    status: str
    submission_deadline: datetime
    required_delivery_date: datetime | None
    terms_and_conditions: str | None
    created_at: datetime
    updated_at: datetime
    items: list[RFQItemResponse]

    model_config = ConfigDict(from_attributes=True)

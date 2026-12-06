from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ProductCreate(BaseModel):
    name: str
    sku: str
    description: str | None = None
    unit: str
    standard_cost: float


class ProductUpdate(BaseModel):
    name: str | None = None
    sku: str | None = None
    description: str | None = None
    unit: str | None = None
    standard_cost: float | None = None
    is_active: bool | None = None


class ProductResponse(BaseModel):
    id: int
    organization_id: int
    name: str
    sku: str
    description: str | None
    unit: str
    standard_cost: float
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
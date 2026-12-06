
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class ProductionOrderCreate(BaseModel):
    product_id: int
    order_number: str
    planned_quantity: int
    priority: str
    planned_start_date: date
    planned_end_date: date


class ProductionOrderResponse(BaseModel):
    id: int
    organization_id: int
    product_id: int
    order_number: str
    planned_quantity: int
    priority: str
    status: str
    planned_start_date: date
    planned_end_date: date
    actual_start_date: datetime | None
    actual_end_date: datetime | None
    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


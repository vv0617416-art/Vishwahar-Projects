
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProductionBatchCreate(BaseModel):
    production_order_id: int
    batch_number: str
    planned_quantity: int


class ProductionBatchUpdate(BaseModel):
    produced_quantity: int = Field(gt=0)
    rejected_quantity: int = Field(default=0, ge=0)


class ProductionBatchResponse(BaseModel):
    id: int
    production_order_id: int
    batch_number: str
    planned_quantity: int
    produced_quantity: int
    rejected_quantity: int
    status: str
    started_at: datetime | None
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

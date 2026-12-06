
from pydantic import BaseModel, Field


class MaterialConsumptionCreate(BaseModel):
    material_id: int = Field(gt=0)
    actual_quantity: float = Field(gt=0)
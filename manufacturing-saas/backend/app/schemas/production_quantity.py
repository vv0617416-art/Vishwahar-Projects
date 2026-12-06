
from pydantic import BaseModel, Field


class ProductionQuantityUpdate(BaseModel):
    produced_quantity: int = Field(ge=0)
    rejected_quantity: int = Field(ge=0)
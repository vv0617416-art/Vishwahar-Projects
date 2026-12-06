from datetime import datetime

from pydantic import BaseModel, ConfigDict


class InventoryTransactionResponse(BaseModel):
    id: int
    material_id: int
    transaction_type: str
    quantity: float
    reference_type: str | None
    reference_id: int | None
    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
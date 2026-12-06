from pydantic import BaseModel
from typing import Optional


class WorkOrderCreate(BaseModel):
    appointment_id: int
    mechanic_id: int
    estimated_cost: float
    notes: str


class WorkOrderUpdate(BaseModel):
    mechanic_id: Optional[int] = None
    estimated_cost: Optional[float] = None
    actual_cost: float
    notes: str
    status: str


class WorkOrderResponse(BaseModel):
    id: int
    appointment_id: int
    mechanic_id: int
    estimated_cost: float
    actual_cost: float | None = None
    notes: str | None = None
    status: str

    class Config:
        from_attributes = True
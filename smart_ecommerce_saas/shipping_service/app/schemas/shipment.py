from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class ShipmentCreate(BaseModel):
    order_id: int
    courier_name: str = Field(min_length=2, max_length=100)
    shipping_address: str = Field(min_length=5, max_length=500)
    estimated_delivery: Optional[datetime] = None


class ShipmentStatusUpdate(BaseModel):
    status: str


class ShipmentResponse(BaseModel):
    id: int
    order_id: int
    customer_id: int
    tracking_number: str
    courier_name: str
    shipping_address: str
    status: str
    estimated_delivery: Optional[datetime]
    shipped_at: Optional[datetime]
    delivered_at: Optional[datetime]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
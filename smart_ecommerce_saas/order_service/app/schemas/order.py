from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

from app.schemas.order_item import (
    OrderItemCreate,
    OrderItemResponse
)


class OrderCreate(BaseModel):
    shipping_address: str = Field(min_length=5, max_length=500)
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderStatusUpdate(BaseModel):
    status: str


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    total_amount: float
    status: str
    shipping_address: str
    created_at: datetime
    items: list[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)
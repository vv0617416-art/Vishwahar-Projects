from pydantic import BaseModel
from typing import Optional, List


class OrderItemInput(BaseModel):
    menu_item_id: int
    quantity: int
    price: float


class OrderCreate(BaseModel):
    branch_id: int
    total_amount: float
    items: Optional[List[OrderItemInput]] = []


class OrderStatusUpdate(BaseModel):
    order_status: str

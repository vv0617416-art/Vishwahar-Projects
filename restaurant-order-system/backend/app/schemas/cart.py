from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class CartItemCreate(BaseModel):
    menu_item_id: int
    quantity: int


class CartItemUpdate(BaseModel):
    quantity: int


class CartItemResponse(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    name: str
    price: Decimal
    subtotal: Decimal

    model_config = ConfigDict(
        from_attributes=True
    )


class CartResponse(BaseModel):
    id: int
    user_id: int
    items: list[CartItemResponse]
    total: Decimal
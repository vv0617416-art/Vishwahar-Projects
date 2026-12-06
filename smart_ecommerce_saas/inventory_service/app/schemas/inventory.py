from pydantic import BaseModel, Field, ConfigDict


class InventoryCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(ge=0)


class InventoryUpdate(BaseModel):
    quantity: int = Field(ge=0)


class InventoryResponse(BaseModel):
    id: int
    product_id: int
    seller_id: int
    quantity: int
    reserved_quantity: int
    available_quantity: int

    model_config = ConfigDict(from_attributes=True)
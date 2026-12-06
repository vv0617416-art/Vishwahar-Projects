from pydantic import BaseModel


class SparePartCreate(BaseModel):
    service_center_id: int
    part_name: str
    stock_quantity: int
    minimum_stock: int
    price: float


class SparePartUpdate(BaseModel):
    service_center_id: int
    part_name: str
    stock_quantity: int
    minimum_stock: int
    price: float


class SparePartResponse(BaseModel):
    id: int
    service_center_id: int
    part_name: str
    stock_quantity: int
    minimum_stock: int
    price: float

    class Config:
        from_attributes = True
from pydantic import BaseModel, ConfigDict


class RawMaterialCreate(BaseModel):
    name: str
    material_code: str
    unit: str
    minimum_stock: float
    current_stock: float = 0
    cost_per_unit: float


class RawMaterialUpdate(BaseModel):
    name: str | None = None
    material_code: str | None = None
    unit: str | None = None
    minimum_stock: float | None = None
    cost_per_unit: float | None = None
    is_active: bool | None = None


class StockReceiveRequest(BaseModel):
    quantity: float


class RawMaterialResponse(BaseModel):
    id: int
    organization_id: int
    name: str
    material_code: str
    unit: str
    minimum_stock: float
    current_stock: float
    cost_per_unit: float
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
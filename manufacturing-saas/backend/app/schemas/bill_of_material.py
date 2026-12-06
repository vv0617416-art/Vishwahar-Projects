from pydantic import BaseModel, ConfigDict


class BillOfMaterialCreate(BaseModel):
    product_id: int
    material_id: int
    required_quantity: float


class BillOfMaterialResponse(BaseModel):
    id: int
    product_id: int
    material_id: int
    required_quantity: float

    model_config = ConfigDict(from_attributes=True)
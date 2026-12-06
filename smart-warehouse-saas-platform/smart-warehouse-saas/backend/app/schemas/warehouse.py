from pydantic import BaseModel, ConfigDict, Field


class WarehouseCreate(BaseModel):
    warehouse_name: str = Field(
        min_length=2,
        max_length=150
    )

    address: str = Field(
        min_length=3,
        max_length=500
    )


class WarehouseUpdate(BaseModel):
    warehouse_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    address: str | None = Field(
        default=None,
        min_length=3,
        max_length=500
    )


class WarehouseResponse(BaseModel):
    id: int
    organization_id: int
    warehouse_name: str
    address: str

    model_config = ConfigDict(from_attributes=True)
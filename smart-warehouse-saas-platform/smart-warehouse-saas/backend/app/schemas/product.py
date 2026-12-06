from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    warehouse_id: int

    name: str = Field(
        min_length=2,
        max_length=150
    )

    sku: str = Field(
        min_length=2,
        max_length=100
    )

    description: str | None = None

    price: Decimal = Field(
        gt=0
    )

    stock_quantity: int = Field(
        ge=0
    )

    minimum_stock: int = Field(
        ge=0
    )

    image_url: str | None = None


class ProductUpdate(BaseModel):
    warehouse_id: int | None = None

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    sku: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    description: str | None = None

    price: Decimal | None = Field(
        default=None,
        gt=0
    )

    stock_quantity: int | None = Field(
        default=None,
        ge=0
    )

    minimum_stock: int | None = Field(
        default=None,
        ge=0
    )

    image_url: str | None = None


class ProductResponse(BaseModel):
    id: int
    organization_id: int
    warehouse_id: int

    name: str
    sku: str

    barcode: str | None
    qr_code: str | None

    description: str | None

    price: Decimal

    stock_quantity: int
    minimum_stock: int

    image_url: str | None

    model_config = ConfigDict(from_attributes=True)
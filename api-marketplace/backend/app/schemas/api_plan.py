from decimal import Decimal

from pydantic import BaseModel, Field


class APIPlanCreate(BaseModel):
    name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )
    price: Decimal = Field(
        ...,
        ge=0,
    )
    requests_per_month: int = Field(
        ...,
        ge=0,
    )
    requests_per_minute: int = Field(
        ...,
        ge=0,
    )


class APIPlanUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )
    price: Decimal | None = Field(
        default=None,
        ge=0,
    )
    requests_per_month: int | None = Field(
        default=None,
        ge=0,
    )
    requests_per_minute: int | None = Field(
        default=None,
        ge=0,
    )
    is_active: bool | None = None


class APIPlanResponse(BaseModel):
    id: int
    api_id: int
    name: str
    price: Decimal
    requests_per_month: int
    requests_per_minute: int
    is_active: bool

    model_config = {
        "from_attributes": True
    }
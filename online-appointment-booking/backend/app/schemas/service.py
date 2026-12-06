from decimal import Decimal

from pydantic import BaseModel, Field


class ServiceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    price: Decimal = Field(gt=0)
    duration_minutes: int = Field(gt=0)


class ServiceUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    description: str | None = None
    price: Decimal | None = Field(
        default=None,
        gt=0,
    )
    duration_minutes: int | None = Field(
        default=None,
        gt=0,
    )
    is_active: bool | None = None


class ServiceResponse(BaseModel):
    id: int
    name: str
    description: str | None
    price: Decimal
    duration_minutes: int
    is_active: bool

    class Config:
        from_attributes = True


class ServiceListResponse(BaseModel):
    items: list[ServiceResponse]
    page: int
    limit: int
    total: int
    total_pages: int
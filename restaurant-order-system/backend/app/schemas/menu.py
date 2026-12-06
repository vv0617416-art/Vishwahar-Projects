from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CategoryCreate(BaseModel):
    name: str


class CategoryResponse(BaseModel):
    id: int
    name: str
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


class MenuItemCreate(BaseModel):
    name: str
    description: str | None = None
    category_id: int
    price: float
    image_url: str | None = None
    is_available: bool = True


class MenuItemUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    category_id: int | None = None
    price: float | None = None
    image_url: str | None = None
    is_available: bool | None = None


class MenuItemResponse(BaseModel):
    id: int
    name: str
    description: str | None
    category_id: int
    price: float
    image_url: str | None
    is_available: bool
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


class MenuListResponse(BaseModel):
    items: list[MenuItemResponse]
    page: int
    limit: int
    total: int
    total_pages: int
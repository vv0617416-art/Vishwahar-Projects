from pydantic import BaseModel, ConfigDict
from datetime import datetime


class PackageCreate(BaseModel):
    title: str
    destination: str
    description: str
    duration: str
    package_price: float
    max_capacity: int
    available_slots: int
    image_url: str | None = None


class PackageUpdate(BaseModel):
    title: str | None = None
    destination: str | None = None
    description: str | None = None
    duration: str | None = None
    package_price: float | None = None
    max_capacity: int | None = None
    available_slots: int | None = None
    image_url: str | None = None


class PackageResponse(BaseModel):
    id: int
    title: str
    destination: str
    description: str
    duration: str
    package_price: float
    max_capacity: int
    available_slots: int
    image_url: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
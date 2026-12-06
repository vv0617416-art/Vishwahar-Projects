
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


DeviceStatus = Literal["ONLINE", "OFFLINE", "WARNING", "ERROR"]


class DeviceCreate(BaseModel):
    device_code: str = Field(min_length=2, max_length=100)
    name: str = Field(min_length=2, max_length=150)
    device_type: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=255)
    site_id: int = Field(gt=0)
    installation_date: date

    temperature_min: Decimal | None = None
    temperature_max: Decimal | None = None
    humidity_min: Decimal | None = None
    humidity_max: Decimal | None = None
    vibration_max: Decimal | None = None
    battery_min: Decimal | None = None

    reporting_interval_seconds: int = Field(default=60, ge=1)


class DeviceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    device_type: str | None = Field(default=None, min_length=2, max_length=100)
    location: str | None = Field(default=None, min_length=2, max_length=255)
    site_id: int | None = Field(default=None, gt=0)
    installation_date: date | None = None
    status: DeviceStatus | None = None
    is_active: bool | None = None

    temperature_min: Decimal | None = None
    temperature_max: Decimal | None = None
    humidity_min: Decimal | None = None
    humidity_max: Decimal | None = None
    vibration_max: Decimal | None = None
    battery_min: Decimal | None = None

    reporting_interval_seconds: int | None = Field(default=None, ge=1)


class DeviceResponse(BaseModel):
    id: int
    device_code: str
    name: str
    device_type: str
    location: str
    site_id: int
    installation_date: date
    status: str
    is_active: bool

    temperature_min: Decimal | None
    temperature_max: Decimal | None
    humidity_min: Decimal | None
    humidity_max: Decimal | None
    vibration_max: Decimal | None
    battery_min: Decimal | None

    reporting_interval_seconds: int
    last_seen_at: datetime | None

    # Cloudinary document information
    document_url: str | None = None
    document_public_id: str | None = None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

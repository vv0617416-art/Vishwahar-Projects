from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SensorReadingCreate(BaseModel):
    event_id: str = Field(min_length=1, max_length=100)
    temperature: float | None = None
    humidity: float | None = Field(default=None, ge=0, le=100)
    vibration: float | None = Field(default=None, ge=0)
    battery_level: float | None = Field(default=None, ge=0, le=100)
    recorded_at: datetime


class SensorReadingResponse(BaseModel):
    id: int
    device_id: int
    event_id: str
    temperature: float | None
    humidity: float | None
    vibration: float | None
    battery_level: float | None
    recorded_at: datetime
    received_at: datetime

    model_config = ConfigDict(from_attributes=True)
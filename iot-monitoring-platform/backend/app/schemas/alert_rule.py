from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


SensorType = Literal[
    "TEMPERATURE",
    "HUMIDITY",
    "VIBRATION",
    "BATTERY",
    "NO_READING",
]

AlertCondition = Literal[
    "GREATER_THAN",
    "LESS_THAN",
    "EQUAL_TO",
]

AlertSeverity = Literal[
    "LOW",
    "MEDIUM",
    "HIGH",
    "CRITICAL",
]


class AlertRuleCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    organization_id: int = Field(gt=0)
    device_id: int | None = Field(default=None, gt=0)
    sensor_type: SensorType
    condition: AlertCondition
    threshold_value: float | None = None
    duration_seconds: int = Field(default=0, ge=0)
    severity: AlertSeverity = "MEDIUM"
    is_active: bool = True


class AlertRuleUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None
    device_id: int | None = Field(default=None, gt=0)
    sensor_type: SensorType | None = None
    condition: AlertCondition | None = None
    threshold_value: float | None = None
    duration_seconds: int | None = Field(default=None, ge=0)
    severity: AlertSeverity | None = None
    is_active: bool | None = None


class AlertRuleResponse(BaseModel):
    id: int
    name: str
    description: str | None
    organization_id: int
    device_id: int | None
    sensor_type: SensorType
    condition: AlertCondition
    threshold_value: float | None
    duration_seconds: int
    severity: AlertSeverity
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
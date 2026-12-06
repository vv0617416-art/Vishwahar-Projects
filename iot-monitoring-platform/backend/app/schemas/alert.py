from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


AlertSeverity = Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]

AlertStatus = Literal["OPEN", "ACKNOWLEDGED", "RESOLVED"]


class AlertCreate(BaseModel):
    organization_id: int = Field(gt=0)
    device_id: int = Field(gt=0)
    rule_id: int | None = Field(default=None, gt=0)
    reading_id: int | None = Field(default=None, gt=0)
    title: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=1)
    severity: AlertSeverity = "MEDIUM"
    triggering_value: float | None = None
    threshold_value: float | None = None


class AlertUpdate(BaseModel):
    status: AlertStatus
    resolution_notes: str | None = None


class AlertResponse(BaseModel):
    id: int
    organization_id: int
    device_id: int
    rule_id: int | None
    reading_id: int | None
    title: str
    message: str
    severity: AlertSeverity
    status: AlertStatus
    triggering_value: float | None
    threshold_value: float | None
    triggered_at: datetime
    acknowledged_by: int | None
    acknowledged_at: datetime | None
    resolved_by: int | None
    resolved_at: datetime | None
    resolution_notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
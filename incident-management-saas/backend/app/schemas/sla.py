from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SLAPolicyCreate(BaseModel):
    priority: str = Field(min_length=2, max_length=100)
    first_response_minutes: int = Field(gt=0)
    resolution_minutes: int = Field(gt=0)
    exclude_pending_time: bool = False
    is_active: bool = True


class SLAPolicyUpdate(BaseModel):
    first_response_minutes: int | None = Field(default=None, gt=0)
    resolution_minutes: int | None = Field(default=None, gt=0)
    exclude_pending_time: bool | None = None
    is_active: bool | None = None


class SLAPolicyResponse(BaseModel):
    id: int
    priority: str
    first_response_minutes: int
    resolution_minutes: int
    exclude_pending_time: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SLATrackingResponse(BaseModel):
    id: int
    incident_id: int
    sla_policy_id: int
    first_response_deadline: datetime
    resolution_deadline: datetime
    first_response_breached: bool
    resolution_breached: bool
    is_paused: bool
    total_paused_seconds: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
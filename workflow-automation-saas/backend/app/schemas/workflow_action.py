from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class WorkflowActionCreate(BaseModel):
    action_type: Literal["send_email", "webhook", "log"]
    configuration: dict[str, Any] = Field(default_factory=dict)
    position: int = Field(default=1, ge=1)


class WorkflowActionUpdate(BaseModel):
    action_type: Literal["send_email", "webhook", "log"] | None = None
    configuration: dict[str, Any] | None = None
    position: int | None = Field(default=None, ge=1)


class WorkflowActionResponse(BaseModel):
    id: int
    workflow_id: int
    action_type: str
    configuration: dict[str, Any]
    position: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class WorkflowTriggerCreate(BaseModel):
    trigger_type: Literal["manual", "scheduled", "webhook"]
    configuration: dict[str, Any] = Field(default_factory=dict)


class WorkflowTriggerUpdate(BaseModel):
    trigger_type: Literal["manual", "scheduled", "webhook"] | None = None
    configuration: dict[str, Any] | None = None


class WorkflowTriggerResponse(BaseModel):
    id: int
    workflow_id: int
    trigger_type: str
    configuration: dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
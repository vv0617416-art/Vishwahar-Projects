
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class WorkflowConditionCreate(BaseModel):
    field: str = Field(
        min_length=1,
        max_length=100,
    )

    operator: Literal[
        "equals",
        "not_equals",
        "greater_than",
        "less_than",
        "contains",
        "not_contains",
    ]

    value: Any


class WorkflowConditionResponse(BaseModel):
    id: int
    workflow_id: int
    rule: dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

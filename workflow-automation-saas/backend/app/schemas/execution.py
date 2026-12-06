
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ExecutionCreate(BaseModel):
    input_data: dict[str, Any] = Field(default_factory=dict)


class ExecutionResponse(BaseModel):
    id: int
    workflow_id: int
    status: str
    input_data: dict[str, Any]
    output_data: dict[str, Any] | None
    error_details: str | None
    retry_of_id: int | None
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExecutionStepLogResponse(BaseModel):
    id: int
    execution_id: int
    action_id: int | None
    status: str
    input_data: dict[str, Any] | None
    output_data: dict[str, Any] | None
    error_details: str | None
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExecutionRetryResponse(BaseModel):
    message: str
    original_execution_id: int
    retry_execution: ExecutionResponse

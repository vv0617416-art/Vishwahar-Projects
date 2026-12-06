from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


IncidentStatus = Literal[
    "OPEN",
    "ASSIGNED",
    "IN_PROGRESS",
    "PENDING",
    "RESOLVED",
    "CLOSED",
]


class IncidentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    category: str = Field(min_length=2, max_length=100)
    priority: str = Field(min_length=2, max_length=100)
    affected_service: str = Field(min_length=2, max_length=150)


class IncidentStatusUpdate(BaseModel):
    status: IncidentStatus
    reason: str | None = Field(default=None, max_length=1000)


class IncidentAssign(BaseModel):
    assigned_agent_id: int | None = None
    assigned_team_id: int | None = None
    reason: str | None = Field(default=None, max_length=1000)


class IncidentResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    priority: str
    status: str
    affected_service: str
    resolution_details: str | None
    reporter_id: int
    assigned_agent_id: int | None
    assigned_team_id: int | None
    created_at: datetime
    updated_at: datetime
    first_response_at: datetime | None
    resolved_at: datetime | None
    closed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class IncidentListResponse(BaseModel):
    items: list[IncidentResponse]
    total: int
    page: int
    limit: int
    pages: int
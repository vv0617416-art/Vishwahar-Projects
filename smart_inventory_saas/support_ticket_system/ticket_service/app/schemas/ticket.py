
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


TicketPriority = Literal["low", "medium", "high", "urgent"]

TicketStatus = Literal[
    "open",
    "in_progress",
    "resolved",
    "closed",
]


class TicketCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    category: str = Field(min_length=2, max_length=100)
    priority: TicketPriority = "medium"


class TicketUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, min_length=5)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    priority: TicketPriority | None = None
    status: TicketStatus | None = None
    resolution_notes: str | None = None


class TicketAssignmentUpdate(BaseModel):
    assigned_agent_id: int | None = Field(default=None, gt=0)


class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    priority: TicketPriority
    status: TicketStatus
    creator_id: int
    assigned_agent_id: int | None
    resolution_notes: str | None
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

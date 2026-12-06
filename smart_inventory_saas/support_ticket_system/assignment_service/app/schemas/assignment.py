
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AssignmentCreate(BaseModel):
    ticket_id: int = Field(gt=0)


class AssignmentResponse(BaseModel):
    id: int
    ticket_id: int
    agent_id: int
    assigned_by: int
    status: str
    assigned_at: datetime
    unassigned_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EscalationCreate(BaseModel):
    incident_id: int = Field(gt=0)
    manager_id: int | None = Field(default=None, gt=0)
    escalation_type: str = Field(min_length=2, max_length=50)
    reason: str = Field(min_length=3, max_length=1000)


class EscalationResponse(BaseModel):
    id: int
    incident_id: int
    manager_id: int | None
    escalation_type: str
    reason: str
    notification_status: str
    escalated_at: datetime

    model_config = ConfigDict(from_attributes=True)
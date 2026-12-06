from datetime import datetime

from pydantic import BaseModel, ConfigDict


class GuideAssignmentCreate(BaseModel):
    package_id: int
    guide_id: int


class GuideAssignmentUpdate(BaseModel):
    assignment_status: str | None = None


class GuideAssignmentResponse(BaseModel):
    id: int
    package_id: int
    guide_id: int
    assignment_status: str
    assigned_at: datetime

    model_config = ConfigDict(from_attributes=True)
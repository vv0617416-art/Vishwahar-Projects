from datetime import datetime
from pydantic import BaseModel


class MaintenanceRequestCreate(BaseModel):
    property_id: int
    issue_title: str
    description: str
    priority: str


class MaintenanceRequestUpdate(BaseModel):
    issue_title: str | None = None
    description: str | None = None
    priority: str | None = None


class MaintenanceStatusUpdate(BaseModel):
    status: str


class MaintenanceAssign(BaseModel):
    staff_id: int


class MaintenanceRequestResponse(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    issue_title: str
    description: str
    priority: str
    status: str
    assigned_staff_id: int | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
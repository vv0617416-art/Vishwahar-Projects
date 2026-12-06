from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


MaintenancePriority = Literal["LOW", "MEDIUM", "HIGH", "URGENT"]

MaintenanceStatus = Literal[
    "PENDING",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
]


class MaintenanceTaskCreate(BaseModel):
    organization_id: int = Field(gt=0)
    device_id: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    priority: MaintenancePriority = "MEDIUM"
    assigned_to: int | None = Field(default=None, gt=0)
    scheduled_date: date | None = None
    due_date: date | None = None


class MaintenanceTaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None
    priority: MaintenancePriority | None = None
    status: MaintenanceStatus | None = None
    assigned_to: int | None = Field(default=None, gt=0)
    scheduled_date: date | None = None
    due_date: date | None = None
    completion_notes: str | None = None


class MaintenanceTaskResponse(BaseModel):
    id: int
    organization_id: int
    device_id: int
    title: str
    description: str | None
    priority: MaintenancePriority
    status: MaintenanceStatus
    assigned_to: int | None
    scheduled_date: date | None
    due_date: date | None
    completed_at: datetime | None
    completion_notes: str | None
    created_by: int | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MaintenanceLogCreate(BaseModel):
    work_performed: str = Field(min_length=2)
    spare_parts_used: str | None = None
    labor_cost: Decimal | None = Field(default=None, ge=0)
    parts_cost: Decimal | None = Field(default=None, ge=0)
    notes: str | None = None


class MaintenanceLogResponse(BaseModel):
    id: int
    maintenance_task_id: int
    technician_id: int | None
    work_performed: str
    spare_parts_used: str | None
    labor_cost: Decimal | None
    parts_cost: Decimal | None
    notes: str | None
    logged_at: datetime

    model_config = ConfigDict(from_attributes=True)
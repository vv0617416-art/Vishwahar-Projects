from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class MachineCreate(BaseModel):
    organization_id: int
    machine_name: str
    machine_code: str
    machine_type: str
    status: str = "AVAILABLE"
    last_maintenance_date: Optional[date] = None
    next_maintenance_date: Optional[date] = None


class MachineUpdate(BaseModel):
    machine_name: Optional[str] = None
    machine_code: Optional[str] = None
    machine_type: Optional[str] = None
    status: Optional[str] = None
    last_maintenance_date: Optional[date] = None
    next_maintenance_date: Optional[date] = None


class MachineResponse(BaseModel):
    id: int
    organization_id: int
    machine_name: str
    machine_code: str
    machine_type: str
    status: str
    last_maintenance_date: Optional[date] = None
    next_maintenance_date: Optional[date] = None
    maintenance_document_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class ProjectCreate(BaseModel):
    organization_id: int
    name: str
    description: Optional[str] = None
    start_date: date
    deadline: date
    project_manager_id: int
    member_ids: list[int] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[date] = None
    deadline: Optional[date] = None
    status: Optional[str] = None
    project_manager_id: Optional[int] = None


class ProjectResponse(BaseModel):
    id: int
    organization_id: int
    name: str
    description: Optional[str]
    start_date: date
    deadline: date
    status: str
    project_manager_id: int
    created_by: int

    model_config = {"from_attributes": True}


class ProjectMemberAdd(BaseModel):
    user_id: int


class ProjectMemberResponse(BaseModel):
    id: int
    project_id: int
    user_id: int

    model_config = {"from_attributes": True}
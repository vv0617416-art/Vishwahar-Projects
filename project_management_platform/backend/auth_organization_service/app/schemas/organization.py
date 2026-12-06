from pydantic import BaseModel, Field
from typing import Optional


class OrganizationCreate(BaseModel):
    name: str
    description: Optional[str] = None


class OrganizationResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    created_by: int

    model_config = {"from_attributes": True}


class MemberAdd(BaseModel):
    email: str
    role: str = "Team Member"


class MemberRoleUpdate(BaseModel):
    role: str


class OrganizationMemberResponse(BaseModel):
    id: int
    organization_id: int
    user_id: int
    role: str

    model_config = {"from_attributes": True}

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class OrganizationCreate(BaseModel):
    name: str
    address: str
    contact_email: EmailStr


class OrganizationResponse(BaseModel):
    id: int
    name: str
    address: str
    contact_email: EmailStr
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OrganizationAdminCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class OrganizationAdminResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    organization_id: int | None

    model_config = ConfigDict(from_attributes=True)
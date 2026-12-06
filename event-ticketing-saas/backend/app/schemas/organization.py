from datetime import datetime

from pydantic import BaseModel


class OrganizationCreate(BaseModel):
    organization_name: str
    subscription_plan: str


class OrganizationUpdate(BaseModel):
    organization_name: str
    subscription_plan: str


class OrganizationResponse(BaseModel):
    id: int
    organization_name: str
    subscription_plan: str
    created_at: datetime

    class Config:
        from_attributes = True
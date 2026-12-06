from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class OrganizationCreate(BaseModel):
    company_name: str


class OrganizationUpdate(BaseModel):
    company_name: Optional[str] = None
    subscription_plan: Optional[str] = None


class OrganizationResponse(BaseModel):
    id: int
    company_name: str
    subscription_plan: str
    stripe_customer_id: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
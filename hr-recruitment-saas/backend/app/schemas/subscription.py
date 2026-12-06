from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class SubscriptionCreate(BaseModel):
    organization_id: int
    plan: str


class SubscriptionUpdate(BaseModel):
    plan: Optional[str] = None
    status: Optional[str] = None
    expiry_date: Optional[datetime] = None


class SubscriptionResponse(BaseModel):
    id: int
    organization_id: int
    plan: str
    status: str
    expiry_date: Optional[datetime]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
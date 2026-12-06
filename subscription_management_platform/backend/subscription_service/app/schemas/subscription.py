from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict
from app.models.subscription import SubscriptionStatus


class SubscriptionCreate(BaseModel):
    plan_id: int


class SubscriptionResponse(BaseModel):
    id: int
    customer_id: int
    plan_id: int
    plan_name: str
    amount: Decimal
    duration: str
    status: SubscriptionStatus
    start_date: datetime | None
    end_date: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
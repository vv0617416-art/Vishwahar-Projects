from datetime import datetime

from pydantic import BaseModel


class SubscriptionCreate(BaseModel):
    api_id: int
    plan_id: int


class SubscriptionResponse(BaseModel):
    id: int
    developer_id: int
    api_id: int
    plan_id: int
    stripe_subscription_id: str | None
    status: str
    started_at: datetime
    expires_at: datetime | None

    model_config = {
        "from_attributes": True
    }
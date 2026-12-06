from pydantic import BaseModel


class SubscriptionCreate(BaseModel):
    plan: str
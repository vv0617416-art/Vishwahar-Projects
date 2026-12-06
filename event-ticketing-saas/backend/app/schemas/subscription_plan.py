from pydantic import BaseModel


class SubscriptionPlanCreate(BaseModel):
    name: str
    description: str | None = None
    price: float
    duration_days: int = 30
    max_events: int = 5
    status: str = "active"
    is_active: bool = True


class SubscriptionPlanResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    price: float
    duration_days: int
    max_events: int
    status: str
    is_active: bool

    class Config:
        from_attributes = True
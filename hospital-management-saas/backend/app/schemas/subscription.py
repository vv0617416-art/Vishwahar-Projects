from datetime import date
from pydantic import BaseModel


class SubscriptionCreate(BaseModel):
    hospital_id: int
    plan_name: str
    price: int
    start_date: date
    end_date: date
    status: str


class SubscriptionUpdate(BaseModel):
    plan_name: str
    price: int
    start_date: date
    end_date: date
    status: str


class SubscriptionResponse(BaseModel):
    id: int
    hospital_id: int
    plan_name: str
    price: int
    start_date: date
    end_date: date
    status: str

    class Config:
        from_attributes = True
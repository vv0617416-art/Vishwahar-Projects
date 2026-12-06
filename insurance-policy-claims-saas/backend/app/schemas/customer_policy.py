from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class PolicyPurchaseRequest(BaseModel):
    policy_plan_id: int


class CustomerPolicyResponse(BaseModel):
    id: int
    customer_id: int
    policy_plan_id: int
    start_date: date
    expiry_date: date
    status: str

    class Config:
        from_attributes = True
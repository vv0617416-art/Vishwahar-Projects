from decimal import Decimal

from pydantic import BaseModel, Field


class PolicyPlanCreate(BaseModel):
    policy_name: str
    category: str
    premium_amount: Decimal = Field(gt=0)
    coverage_amount: Decimal = Field(gt=0)
    duration: int = Field(gt=0)


class PolicyPlanUpdate(BaseModel):
    policy_name: str | None = None
    category: str | None = None
    premium_amount: Decimal | None = Field(default=None, gt=0)
    coverage_amount: Decimal | None = Field(default=None, gt=0)
    duration: int | None = Field(default=None, gt=0)


class PolicyPlanResponse(BaseModel):
    id: int
    company_id: int
    policy_name: str
    category: str
    premium_amount: Decimal
    coverage_amount: Decimal
    duration: int

    class Config:
        from_attributes = True
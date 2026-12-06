from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


DealStage = Literal[
    "Lead",
    "Qualified",
    "Proposal",
    "Negotiation",
    "Won",
    "Lost",
]


class DealCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    description: str | None = None
    customer_id: int = Field(gt=0)
    value: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    stage: DealStage = "Lead"
    expected_close_date: datetime | None = None


class DealUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None
    customer_id: int | None = Field(default=None, gt=0)
    value: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
    )
    stage: DealStage | None = None
    expected_close_date: datetime | None = None


class DealResponse(BaseModel):
    id: int
    title: str
    description: str | None
    customer_id: int
    owner_id: int
    value: Decimal
    stage: DealStage
    expected_close_date: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
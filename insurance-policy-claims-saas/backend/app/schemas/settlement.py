from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class SettlementCreate(BaseModel):
    claim_id: int
    settlement_amount: Decimal = Field(gt=0)


class SettlementResponse(BaseModel):
    id: int
    claim_id: int
    settlement_amount: Decimal
    settlement_date: date

    class Config:
        from_attributes = True
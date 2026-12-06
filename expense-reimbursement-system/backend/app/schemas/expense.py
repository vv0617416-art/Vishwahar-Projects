from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ExpenseCreate(BaseModel):
    category_id: int
    amount: Decimal = Field(gt=0)
    description: str | None = None
    expense_date: date


class ExpenseUpdate(BaseModel):
    category_id: int | None = None
    amount: Decimal | None = Field(default=None, gt=0)
    description: str | None = None
    expense_date: date | None = None


class ExpenseResponse(BaseModel):
    id: int
    expense_number: str
    user_id: int
    category_id: int
    amount: Decimal
    description: str | None
    expense_date: date
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExpenseListResponse(BaseModel):
    items: list[ExpenseResponse]
    page: int
    limit: int
    total: int
    total_pages: int
from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict


class OfferLetterCreate(BaseModel):
    application_id: int
    salary: Decimal
    joining_date: date


class OfferLetterUpdate(BaseModel):
    salary: Optional[Decimal] = None
    joining_date: Optional[date] = None
    status: Optional[str] = None


class OfferLetterResponse(BaseModel):
    id: int
    application_id: int
    offer_pdf: Optional[str]
    salary: Decimal
    joining_date: date
    status: str

    model_config = ConfigDict(from_attributes=True)
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel



class LeaseCreate(BaseModel):
    application_id: int
    start_date: date
    end_date: date



class LeaseRenew(BaseModel):
    end_date: date



class LeaseStatusUpdate(BaseModel):
    status: str



class LeaseResponse(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    start_date: date
    end_date: date
    monthly_rent: Decimal
    lease_document_url: str | None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
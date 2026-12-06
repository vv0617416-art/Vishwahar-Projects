from pydantic import BaseModel
from datetime import date


class LeaseCreate(BaseModel):
    property_id: int
    start_date: date
    end_date: date
    monthly_rent: int


class LeaseOut(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    start_date: date
    end_date: date
    monthly_rent: int
    status: str

    class Config:
        from_attributes = True   # ✅ Pydantic v2 fix
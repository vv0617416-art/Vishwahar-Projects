from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel



class PropertyCreate(BaseModel):
    title: str
    description: str
    address: str
    city: str
    monthly_rent: Decimal
    security_deposit: Decimal
    bedrooms: int
    bathrooms: int



class PropertyUpdate(BaseModel):
    title: str
    description: str
    address: str
    city: str
    monthly_rent: Decimal
    security_deposit: Decimal
    bedrooms: int
    bathrooms: int
    status: str



class PropertyResponse(BaseModel):
    id: int
    owner_id: int
    title: str
    description: str
    address: str
    city: str
    monthly_rent: Decimal
    security_deposit: Decimal
    bedrooms: int
    bathrooms: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
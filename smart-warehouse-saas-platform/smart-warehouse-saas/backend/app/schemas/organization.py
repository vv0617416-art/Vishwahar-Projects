from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr




class OrganizationCreate(BaseModel):
    organization_name: str
    email: EmailStr
    phone: str
    address: Optional[str] = None




class OrganizationUpdate(BaseModel):
    organization_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None




class OrganizationResponse(BaseModel):
    id: int
    organization_name: str
    email: EmailStr
    phone: str
    address: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
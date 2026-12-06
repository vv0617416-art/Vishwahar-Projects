
from typing import Optional

from pydantic import BaseModel, EmailStr


class CustomerData(BaseModel):
    id: Optional[int] = None
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None


class CustomerPayload(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None

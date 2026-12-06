from datetime import date
from pydantic import BaseModel


class CustomerCreate(BaseModel):
    user_id: int
    organization_id: int
    phone: str
    country: str
    date_of_birth: date | None = None


class CustomerResponse(BaseModel):
    id: int
    user_id: int
    organization_id: int
    phone: str
    country: str
    date_of_birth: date | None

    class Config:
        from_attributes = True
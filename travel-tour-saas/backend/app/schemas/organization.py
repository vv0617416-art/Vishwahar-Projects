from pydantic import BaseModel, EmailStr


class OrganizationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    subscription_plan: str


class OrganizationResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    subscription_plan: str
    stripe_customer_id: str | None

    class Config:
        from_attributes = True
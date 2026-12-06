from pydantic import BaseModel


class CompanyCreate(BaseModel):
    company_name: str
    subscription_plan: str


class CompanyUpdate(BaseModel):
    company_name: str | None = None
    subscription_plan: str | None = None


class CompanyResponse(BaseModel):
    id: int
    company_name: str
    subscription_plan: str

    class Config:
        from_attributes = True
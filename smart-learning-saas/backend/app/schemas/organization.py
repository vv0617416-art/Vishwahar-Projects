from pydantic import BaseModel


class OrganizationCreate(BaseModel):
    organization_name: str
    subscription_plan: str


class OrganizationResponse(BaseModel):
    id: int
    organization_name: str
    subscription_plan: str

    class Config:
        from_attributes = True
from pydantic import BaseModel, EmailStr




class OrganizationCreate(BaseModel):

    organization_name: str

    admin_full_name: str

    admin_email: EmailStr

    admin_password: str

    subscription_plan: str = "Starter"
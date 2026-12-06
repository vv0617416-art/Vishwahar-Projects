from pydantic import BaseModel, EmailStr


class VendorCreate(BaseModel):
    company_name: str
    contact_name: str
    email: EmailStr
    phone: str
    vendor_type: str


class VendorUpdate(BaseModel):
    company_name: str | None = None
    contact_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    vendor_type: str | None = None


class VendorResponse(BaseModel):
    id: int
    organization_id: int
    company_name: str
    contact_name: str
    email: EmailStr
    phone: str
    vendor_type: str

    class Config:
        from_attributes = True
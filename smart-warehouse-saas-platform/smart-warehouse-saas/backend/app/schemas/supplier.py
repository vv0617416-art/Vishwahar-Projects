from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SupplierCreate(BaseModel):
    supplier_name: str = Field(
        min_length=2,
        max_length=150
    )

    email: EmailStr

    phone: str | None = Field(
        default=None,
        max_length=30
    )


class SupplierUpdate(BaseModel):
    supplier_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        max_length=30
    )


class SupplierResponse(BaseModel):
    id: int
    organization_id: int
    supplier_name: str
    email: EmailStr
    phone: str | None

    model_config = ConfigDict(from_attributes=True)
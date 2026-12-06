from pydantic import BaseModel, EmailStr


class MaintenanceStaffCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str


class MaintenanceStaffUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None


class MaintenanceStaffResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str

    class Config:
        from_attributes = True
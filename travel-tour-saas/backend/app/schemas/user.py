from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    organization_id: int | None = None
    full_name: str
    email: EmailStr
    password: str
    role: str


class UserResponse(BaseModel):
    id: int
    organization_id: int | None
    full_name: str
    email: EmailStr
    role: str
    is_active: bool

    class Config:
        from_attributes = True
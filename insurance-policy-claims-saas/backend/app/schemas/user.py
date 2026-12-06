from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str


class UserResponse(BaseModel):
    id: int
    company_id: int | None
    full_name: str
    email: str
    role: str

    class Config:
        from_attributes = True


class CustomerCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str


class CustomerResponse(BaseModel):
    id: int
    company_id: int | None
    full_name: str
    email: str
    role: str

    class Config:
        from_attributes = True
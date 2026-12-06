from pydantic import BaseModel, EmailStr


class UserUpdate(BaseModel):
    full_name: str
    email: EmailStr
    role: str
    service_center_id: int


class UserResponse(BaseModel):
    id: int
    service_center_id: int
    full_name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True
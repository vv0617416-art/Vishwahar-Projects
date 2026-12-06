
from pydantic import BaseModel, EmailStr


class UserRegister(BaseModel):
    hospital_id: int
    full_name: str
    email: EmailStr
    password: str
    role: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    hospital_id: int
    full_name: str
    email: EmailStr
    role: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    hospital_id: int
    full_name: str
    email: EmailStr
    role: str


class UserResponse(BaseModel):
    id: int
    hospital_id: int
    full_name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True
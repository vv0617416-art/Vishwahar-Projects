
from pydantic import BaseModel, EmailStr


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class RegisterPayload(BaseModel):
    name: str
    email: EmailStr
    password: str


class TokenPayload(BaseModel):
    access_token: str
    token_type: str = "bearer"

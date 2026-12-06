from pydantic import BaseModel, EmailStr


class RegisterSchema(BaseModel):
    service_center_id: int
    full_name: str
    email: EmailStr
    password: str
    role: str


class LoginSchema(BaseModel):
    email: EmailStr
    password: str


class TokenSchema(BaseModel):
    access_token: str
    token_type: str
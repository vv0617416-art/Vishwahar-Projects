from pydantic import BaseModel, EmailStr


class RegisterSchema(BaseModel):
    studio_name: str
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
from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):

    name: str

    email: EmailStr

    password: str 

    role: str = "Customer"


class UserLogin(BaseModel):

    email: EmailStr

    password: str


class UserResponse(BaseModel):

    id: int

    name: str

    email: EmailStr

    role: str

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"


class UserUpdate(BaseModel):

    name: str
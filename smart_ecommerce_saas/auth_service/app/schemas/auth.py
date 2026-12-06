from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):

    name: str = Field(..., min_length=2, max_length=100)

    email: EmailStr

    password: str 


class UserLogin(BaseModel):

    email: EmailStr

    password: str


class UserResponse(BaseModel):

    id: int

    name: str

    email: EmailStr

    role: str

    is_active: str

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):

    access_token: str

    refresh_token: str

    token_type: str = "bearer"
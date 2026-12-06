from pydantic import BaseModel, EmailStr


class UserRegister(BaseModel):

    name: str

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

    class Config:

        from_attributes = True


class UserCreate(BaseModel):

    name: str

    email: EmailStr

    password: str

    class Config:

        from_attributes = True


# CHANGE PASSWORD
class ChangePassword(BaseModel):

    current_password: str

    new_password: str

    confirm_password: str
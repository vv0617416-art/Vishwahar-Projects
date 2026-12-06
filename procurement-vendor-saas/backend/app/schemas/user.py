
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserCreate(BaseModel):
    full_name: str = Field(
        min_length=1,
        max_length=150,
        validation_alias="name",
    )
    email: EmailStr
    password: str = Field(min_length=1)
    role: Literal[
        "admin",
        "procurement_manager",
        "approver",
        "vendor",
    ]
    department_id: int | None = None

    model_config = ConfigDict(
        populate_by_name=True,
        str_strip_whitespace=True,
    )


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    department_id: int | None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=150
    )

    email: EmailStr

    password: str = Field(
        min_length=6
    )

    role: str = Field(
        default="warehouse_manager",
        pattern="^(warehouse_manager|sales_executive|supplier)$"
    )

    warehouse_id: int | None = None


class UserUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    email: EmailStr | None = None

    role: str | None = Field(
        default=None,
        pattern="^(warehouse_manager|sales_executive|supplier)$"
    )

    warehouse_id: int | None = None


class UserResponse(BaseModel):
    id: int
    organization_id: int
    warehouse_id: int | None
    full_name: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
from datetime import datetime

from pydantic import BaseModel, Field


class APIBase(BaseModel):
    name: str = Field(
        ...,
        min_length=2,
        max_length=150,
    )
    slug: str = Field(
        ...,
        min_length=2,
        max_length=150,
    )
    description: str | None = None
    category: str | None = None


class APICreate(APIBase):
    pass


class APIUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    slug: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    description: str | None = None
    category: str | None = None


class APIResponse(APIBase):
    id: int
    organization_id: int
    status: str
    created_at: datetime

    model_config = {
        "from_attributes": True
    }
from datetime import datetime

from pydantic import BaseModel, Field


class APIVersionCreate(BaseModel):
    version: str = Field(
        ...,
        min_length=1,
        max_length=50,
    )
    base_url: str = Field(
        ...,
        min_length=1,
        max_length=500,
    )


class APIVersionUpdate(BaseModel):
    version: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )
    base_url: str | None = Field(
        default=None,
        min_length=1,
        max_length=500,
    )
    status: str | None = None


class APIVersionResponse(BaseModel):
    id: int
    api_id: int
    version: str
    base_url: str
    status: str
    created_at: datetime

    model_config = {
        "from_attributes": True
    }

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CollectionCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None


class CollectionUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )
    description: str | None = None


class CollectionResponse(BaseModel):
    id: int
    workspace_id: int
    name: str
    description: str | None
    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

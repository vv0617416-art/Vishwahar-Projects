from pydantic import BaseModel, Field


class APIEndpointCreate(BaseModel):
    method: str = Field(
        ...,
        min_length=1,
        max_length=10,
    )
    path: str = Field(
        ...,
        min_length=1,
        max_length=255,
    )
    description: str | None = None
    authentication_required: bool = True


class APIEndpointUpdate(BaseModel):
    method: str | None = Field(
        default=None,
        min_length=1,
        max_length=10,
    )
    path: str | None = Field(
        default=None,
        min_length=1,
        max_length=255,
    )
    description: str | None = None
    authentication_required: bool | None = None


class APIEndpointResponse(BaseModel):
    id: int
    api_version_id: int
    method: str
    path: str
    description: str | None
    authentication_required: bool

    model_config = {
        "from_attributes": True
    }
from datetime import datetime

from pydantic import BaseModel, Field


class APIKeyCreate(BaseModel):
    subscription_id: int
    name: str | None = Field(
        default=None,
        max_length=100,
    )
    expires_at: datetime | None = None


class APIKeyResponse(BaseModel):
    id: int
    developer_id: int
    subscription_id: int
    key_prefix: str
    is_active: bool
    created_at: datetime
    last_used_at: datetime | None
    expires_at: datetime | None

    model_config = {
        "from_attributes": True,
    }


class APIKeyGenerateResponse(APIKeyResponse):
    api_key: str


class APIKeyUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        max_length=100,
    )
    expires_at: datetime | None = None


class APIKeyRevokeResponse(BaseModel):
    message: str
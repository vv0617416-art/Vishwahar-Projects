from pydantic import BaseModel, Field


class WebhookCreate(BaseModel):
    event_type: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )
    target_url: str = Field(
        ...,
        min_length=1,
        max_length=500,
    )


class WebhookUpdate(BaseModel):
    event_type: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    target_url: str | None = Field(
        default=None,
        min_length=1,
        max_length=500,
    )
    is_active: bool | None = None


class WebhookResponse(BaseModel):
    id: int
    api_id: int
    event_type: str
    target_url: str
    is_active: bool

    model_config = {
        "from_attributes": True,
    }
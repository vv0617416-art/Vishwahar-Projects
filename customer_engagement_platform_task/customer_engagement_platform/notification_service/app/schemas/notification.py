from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NotificationCreate(BaseModel):
    recipient_id: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=150)
    message: str = Field(min_length=1)
    notification_type: str = Field(
        default="General",
        max_length=50,
    )
    related_entity_type: str | None = Field(
        default=None,
        max_length=50,
    )
    related_entity_id: int | None = Field(
        default=None,
        gt=0,
    )


class NotificationResponse(BaseModel):
    id: int
    recipient_id: int
    title: str
    message: str
    notification_type: str
    related_entity_type: str | None
    related_entity_id: int | None
    is_read: bool
    created_at: datetime
    read_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class NotificationReadUpdate(BaseModel):
    is_read: bool = True
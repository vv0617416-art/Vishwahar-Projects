from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NotificationCreate(BaseModel):
    user_id: int | None = None
    notification_type: str = Field(min_length=1, max_length=50)
    title: str = Field(min_length=1, max_length=150)
    message: str = Field(min_length=1)
    reference_id: int | None = None
    to_email: str | None = None


class NotificationResponse(BaseModel):
    id: int
    user_id: int | None
    notification_type: str
    title: str
    message: str
    reference_id: int | None
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
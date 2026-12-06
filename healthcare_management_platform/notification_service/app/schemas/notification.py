
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict

from app.models.notification import (
    NotificationType,
    NotificationStatus
)


class NotificationCreate(BaseModel):
    user_id: int = Field(gt=0)
    notification_type: NotificationType
    title: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=5)
    recipient_email: Optional[str] = None


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    notification_type: NotificationType
    title: str
    message: str
    recipient_email: Optional[str]
    status: NotificationStatus
    sent_at: Optional[datetime]
    created_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)


class NotificationStatusUpdate(BaseModel):
    status: NotificationStatus

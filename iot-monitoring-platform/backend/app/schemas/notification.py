from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


NotificationType = Literal[
    "ALERT",
    "MAINTENANCE",
    "DEVICE",
    "SYSTEM",
]


class NotificationCreate(BaseModel):
    organization_id: int = Field(gt=0)
    user_id: int | None = Field(default=None, gt=0)
    title: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=1)
    notification_type: NotificationType = "SYSTEM"


class NotificationResponse(BaseModel):
    id: int
    organization_id: int
    user_id: int | None
    title: str
    message: str
    notification_type: NotificationType
    is_read: bool
    created_at: datetime
    read_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class NotificationReadUpdate(BaseModel):
    is_read: bool = True
from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models.notification import (
    NotificationType,
    NotificationStatus
)


class NotificationCreate(BaseModel):

    user_id: int

    booking_id: int

    recipient_email: EmailStr

    subject: str

    message: str

    notification_type: NotificationType


class NotificationResponse(BaseModel):

    id: int

    user_id: int

    booking_id: int

    recipient_email: EmailStr

    subject: str

    message: str

    notification_type: NotificationType

    status: NotificationStatus

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
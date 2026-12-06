from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict


class NotificationCreate(BaseModel):
    user_id: int
    recipient_email: EmailStr
    subject: str
    message: str
    notification_type: str


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    recipient_email: EmailStr
    subject: str
    message: str
    notification_type: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class NotificationSummaryResponse(BaseModel):
    total_notifications: int
    sent_notifications: int
    failed_notifications: int
    pending_notifications: int
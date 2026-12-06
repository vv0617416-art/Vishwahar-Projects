from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict


class NotificationCreate(BaseModel):
    user_id: int
    order_id: int | None = None
    payment_id: int | None = None

    title: str
    message: str

    notification_type: str = "Email"

    recipient_email: EmailStr


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    order_id: int | None
    payment_id: int | None

    title: str
    message: str

    notification_type: str
    status: str

    recipient_email: str | None
    created_at: datetime
    sent_at: datetime | None

    model_config = ConfigDict(from_attributes=True)
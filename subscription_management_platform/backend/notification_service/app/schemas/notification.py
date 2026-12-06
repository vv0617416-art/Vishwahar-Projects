
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class NotificationCreate(BaseModel):
    customer_id: int | None = None
    recipient_role: str = "Customer"
    title: str
    message: str
    notification_type: str


class NotificationResponse(BaseModel):
    id: int
    customer_id: int | None
    recipient_role: str
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

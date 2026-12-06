
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WebhookDeliveryLogResponse(BaseModel):
    id: int
    purchase_order_id: int | None
    event_type: str
    webhook_url: str
    http_status_code: int | None
    status: str
    attempt_count: int
    response_body: str | None
    error_message: str | None
    created_at: datetime
    delivered_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

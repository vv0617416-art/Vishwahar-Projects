from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    id: int
    user_id: int | None
    action: str
    entity_type: str
    entity_id: int
    details: dict[str, Any] | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
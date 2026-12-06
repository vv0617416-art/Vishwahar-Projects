
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ActivityData(BaseModel):
    id: Optional[int] = None
    customer_id: int
    user_id: int
    activity_type: str
    description: str
    created_at: Optional[datetime] = None


class ActivityPayload(BaseModel):
    customer_id: int
    activity_type: str
    description: str

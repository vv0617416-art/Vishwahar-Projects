from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class AnalyticsResponse(BaseModel):
    id: int
    total_events: int
    total_bookings: int
    total_revenue: Decimal
    pending_bookings: int
    confirmed_bookings: int
    cancelled_bookings: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
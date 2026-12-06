
from typing import Any, Optional
from pydantic import BaseModel


class AnalyticsOverview(BaseModel):
    total_doctors: int = 0
    total_appointments: int = 0
    pending_appointments: int = 0
    confirmed_appointments: int = 0
    rejected_appointments: int = 0
    cancelled_appointments: int = 0
    completed_appointments: int = 0
    total_medical_records: int = 0
    total_notifications: int = 0


class AnalyticsResponse(BaseModel):
    status: str
    data: dict[str, Any]
    errors: Optional[dict[str, str]] = None

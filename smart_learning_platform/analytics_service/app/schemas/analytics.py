
from datetime import datetime
from typing import Optional, Any

from pydantic import BaseModel, ConfigDict


class AnalyticsResponse(BaseModel):
    id: int
    report_type: str

    total_users: int
    total_students: int
    total_instructors: int

    total_courses: int
    total_enrollments: int

    total_assessments: int
    total_submissions: int

    additional_data: Optional[dict[str, Any]] = None
    generated_at: datetime

    model_config = ConfigDict(from_attributes=True)

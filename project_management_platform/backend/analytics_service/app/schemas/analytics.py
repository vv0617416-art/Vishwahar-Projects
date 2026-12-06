from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AnalyticsReportCreate(BaseModel):
    organization_id: int
    project_id: int | None = None
    report_type: str
    report_data: dict[str, Any]


class AnalyticsReportResponse(BaseModel):
    id: int
    organization_id: int
    project_id: int | None
    report_type: str
    report_data: dict[str, Any]
    generated_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
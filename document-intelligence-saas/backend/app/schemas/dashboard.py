
from datetime import datetime

from pydantic import BaseModel


class UploadTrendItem(BaseModel):
    date: str
    count: int


class StatusDistributionItem(BaseModel):
    status: str
    count: int


class RecentUploadItem(BaseModel):
    id: int
    workspace_id: int
    title: str
    original_filename: str
    file_type: str
    processing_status: str
    uploaded_at: datetime


class DashboardAnalyticsResponse(BaseModel):
    total_documents: int
    processed_documents: int
    processing_failures: int
    active_workspaces: int
    uploads_over_time: list[UploadTrendItem]
    processing_status_distribution: list[StatusDistributionItem]
    recent_uploads: list[RecentUploadItem]

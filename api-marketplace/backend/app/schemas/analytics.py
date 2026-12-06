from datetime import date

from pydantic import BaseModel


class UsageAnalyticsResponse(BaseModel):
    total_requests: int
    successful_requests: int
    failed_requests: int
    average_response_time_ms: float
    error_rate: float


class DailyRequestResponse(BaseModel):
    date: date
    total_requests: int


class APIUsageResponse(BaseModel):
    api_id: int
    api_name: str
    total_requests: int


class EndpointUsageResponse(BaseModel):
    endpoint_id: int
    method: str
    path: str
    total_requests: int


class DeveloperUsageResponse(BaseModel):
    developer_id: int
    developer_name: str
    total_requests: int
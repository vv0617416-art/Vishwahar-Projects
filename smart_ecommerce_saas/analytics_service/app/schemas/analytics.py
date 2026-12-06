from pydantic import BaseModel
from typing import Any


class OverviewResponse(BaseModel):
    total_users: int
    total_products: int
    total_inventory_items: int
    total_orders: int
    total_revenue: float
    total_payments: int
    total_shipments: int
    total_notifications: int


class StatusSummaryResponse(BaseModel):
    total: int
    statuses: dict[str, int]


class RevenueSummaryResponse(BaseModel):
    total_revenue: float
    successful_payments: int
    failed_payments: int
    pending_payments: int


class AnalyticsDashboardResponse(BaseModel):
    overview: OverviewResponse
    order_summary: StatusSummaryResponse
    payment_summary: RevenueSummaryResponse
    shipment_summary: StatusSummaryResponse
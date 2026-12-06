from pydantic import BaseModel, ConfigDict


class CustomerStatistics(BaseModel):
    total: int


class DealStatistics(BaseModel):
    total: int
    total_value: float
    won_value: float
    stage_breakdown: dict[str, int]


class ActivityStatistics(BaseModel):
    total: int
    type_breakdown: dict[str, int]
    status_breakdown: dict[str, int]


class DashboardStatistics(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    customers: CustomerStatistics
    deals: DealStatistics
    activities: ActivityStatistics
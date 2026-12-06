from dataclasses import dataclass


@dataclass
class AnalyticsSummary:
    total_customers: int
    total_deals: int
    total_deal_value: float
    won_deal_value: float
    total_activities: int
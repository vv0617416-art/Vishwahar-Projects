import asyncio

from app.services.http_client import (
    fetch_customers,
    fetch_deals,
    fetch_activities,
)


def extract_items(data):
    """Support both list responses and paginated dictionary responses."""
    if isinstance(data, list):
        return data

    if isinstance(data, dict):
        items = data.get("items", data.get("data", []))
        return items if isinstance(items, list) else []

    return []


async def get_dashboard_statistics(token: str):
    # Fetch data from the three independent microservices.
    customers_data, deals_data, activities_data = await asyncio.gather(
        fetch_customers(token),
        fetch_deals(token),
        fetch_activities(token),
    )

    customers = extract_items(customers_data)
    deals = extract_items(deals_data)
    activities = extract_items(activities_data)

    # Calculate deal statistics.
    stage_counts = {}
    total_deal_value = 0.0
    won_deal_value = 0.0

    for deal in deals:
        stage = deal.get("stage", "Unknown")
        stage_counts[stage] = stage_counts.get(stage, 0) + 1

        value = float(deal.get("value") or 0)
        total_deal_value += value

        if stage == "Won":
            won_deal_value += value

    # Calculate activity statistics.
    activity_type_counts = {}
    activity_status_counts = {}

    for activity in activities:
        activity_type = activity.get("activity_type", "Unknown")
        activity_status = activity.get("status", "Unknown")

        activity_type_counts[activity_type] = (
            activity_type_counts.get(activity_type, 0) + 1
        )

        activity_status_counts[activity_status] = (
            activity_status_counts.get(activity_status, 0) + 1
        )

    return {
        "customers": {
            "total": len(customers),
        },
        "deals": {
            "total": len(deals),
            "total_value": round(total_deal_value, 2),
            "won_value": round(won_deal_value, 2),
            "stage_breakdown": stage_counts,
        },
        "activities": {
            "total": len(activities),
            "type_breakdown": activity_type_counts,
            "status_breakdown": activity_status_counts,
        },
    }
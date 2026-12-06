
import httpx

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_admin
from app.core.config import (
    AUTH_SERVICE_URL,
    SUBSCRIPTION_SERVICE_URL,
    PAYMENT_SERVICE_URL
)

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


def fetch_service_data(url: str, token: str):
    try:
        response = httpx.get(
            url,
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=10
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Unable to fetch data from service: {url}"
            )

        return response.json()

    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Service is unavailable: {url}"
        )


@router.get("/dashboard")
def get_dashboard_analytics(
    admin: dict = Depends(get_current_admin)
):
    token = admin["access_token"]

    customers = fetch_service_data(
        f"{AUTH_SERVICE_URL}/auth/customers",
        token
    )

    subscriptions = fetch_service_data(
        f"{SUBSCRIPTION_SERVICE_URL}/subscriptions/admin/all",
        token
    )

    payments = fetch_service_data(
        f"{PAYMENT_SERVICE_URL}/payments/admin/all",
        token
    )

    total_customers = len(customers)

    total_subscriptions = len(subscriptions)

    active_subscriptions = sum(
        1 for subscription in subscriptions
        if subscription.get("status") == "Active"
    )

    total_revenue = sum(
        float(payment.get("amount", 0))
        for payment in payments
        if payment.get("status") == "Succeeded"
    )

    return {
        "message": "Analytics dashboard data fetched successfully",
        "admin_id": admin.get("sub"),
        "total_customers": total_customers,
        "total_subscriptions": total_subscriptions,
        "active_subscriptions": active_subscriptions,
        "total_revenue": round(total_revenue, 2)
    }

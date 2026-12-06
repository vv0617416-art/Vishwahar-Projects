
from fastapi import APIRouter, Depends

from app.core.dependencies import require_role
from app.services.analytics_client import (
    get_doctors,
    get_appointments,
    get_medical_records,
    get_notifications
)
from app.schemas.analytics import AnalyticsOverview


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


@router.get("/overview", response_model=AnalyticsOverview)
def get_analytics_overview(
    current_user: dict = Depends(require_role("Admin"))
):
    token = current_user["token"]

    doctors = get_doctors(token)
    appointments = get_appointments(token)
    records = get_medical_records(token)
    notifications = get_notifications(token)

    return {
        "total_doctors": len(doctors),
        "total_appointments": len(appointments),

        "pending_appointments": sum(
            1 for item in appointments
            if item["status"].lower() == "pending"
        ),

        "confirmed_appointments": sum(
            1 for item in appointments
            if item["status"].lower() == "confirmed"
        ),

        "rejected_appointments": sum(
            1 for item in appointments
            if item["status"].lower() == "rejected"
        ),

        "cancelled_appointments": sum(
            1 for item in appointments
            if item["status"].lower() == "cancelled"
        ),

        "completed_appointments": sum(
            1 for item in appointments
            if item["status"].lower() == "completed"
        ),

        "total_medical_records": len(records),
        "total_notifications": len(notifications)
    }

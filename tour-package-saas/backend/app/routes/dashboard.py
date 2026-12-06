from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.dashboard import (
    DashboardResponse,
    RevenueResponse
)

from app.services.dashboard_service import (
    get_dashboard_summary,
    get_revenue_summary
)

from app.core.dependencies import get_current_admin
from app.models.user import User
from app.schemas.dashboard import (
    DashboardResponse,
    RevenueResponse,
    BookingReportResponse,
    PackageReportResponse
)

from app.services.dashboard_service import (
    get_dashboard_summary,
    get_revenue_summary,
    get_booking_report,
    get_package_report
)

router = APIRouter()


@router.get(
    "/admin",
    response_model=DashboardResponse
)
def admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return get_dashboard_summary(db)


@router.get(
    "/revenue",
    response_model=RevenueResponse
)
def revenue_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return get_revenue_summary(db)

@router.get(
    "/bookings",
    response_model=BookingReportResponse
)
def booking_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return get_booking_report(db)


@router.get(
    "/packages",
    response_model=list[PackageReportResponse]
)
def package_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return get_package_report(db)


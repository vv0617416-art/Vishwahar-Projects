
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.dashboard import DashboardAnalyticsResponse
from app.services.dashboard_service import get_dashboard_analytics

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/analytics",
    response_model=DashboardAnalyticsResponse,
)
def dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_dashboard_analytics(
        db=db,
        user_id=current_user.id,
    )

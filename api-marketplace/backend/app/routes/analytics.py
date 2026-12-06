from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_db, get_current_user, require_role
from app.models.user import User
from app.services.analytics_service import (
    get_usage_analytics,
    get_daily_requests,
    get_api_usage,
    get_endpoint_usage,
    get_developer_usage,
)


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


# ============================================================
# Overall Usage Analytics
# ============================================================

@router.get("/usage")
def usage_analytics(
    api_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    developer_id = None

    if current_user.role == "developer":
        developer_id = current_user.id

    return get_usage_analytics(
        db=db,
        developer_id=developer_id,
        api_id=api_id,
    )


# ============================================================
# Daily Request Analytics
# ============================================================

@router.get("/daily")
def daily_request_analytics(
    api_id: int | None = Query(default=None),
    days: int = Query(default=30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    developer_id = None

    if current_user.role == "developer":
        developer_id = current_user.id

    return get_daily_requests(
        db=db,
        developer_id=developer_id,
        api_id=api_id,
        days=days,
    )


# ============================================================
# API Usage Analytics
# ============================================================

@router.get("/apis")
def api_usage_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    developer_id = None

    if current_user.role == "developer":
        developer_id = current_user.id

    return get_api_usage(
        db=db,
        developer_id=developer_id,
    )


# ============================================================
# Endpoint Usage Analytics
# ============================================================

@router.get("/endpoints")
def endpoint_usage_analytics(
    api_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    developer_id = None

    if current_user.role == "developer":
        developer_id = current_user.id

    return get_endpoint_usage(
        db=db,
        api_id=api_id,
        developer_id=developer_id,
    )


# ============================================================
# Developer Usage Analytics
# ============================================================

@router.get("/developers")
def developer_usage_analytics(
    api_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin", "api_provider")
    ),
):
    return get_developer_usage(
        db=db,
        api_id=api_id,
    )
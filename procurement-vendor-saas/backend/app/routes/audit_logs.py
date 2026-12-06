
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import require_roles

from app.models.audit_log import AuditLog
from app.models.user import User

from app.schemas.audit_log import AuditLogResponse


router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
)


@router.get(
    "/",
    response_model=list[AuditLogResponse],
)
def list_audit_logs(
    entity_type: str | None = Query(default=None),
    entity_id: int | None = Query(default=None, gt=0),
    action: str | None = Query(default=None),
    user_id: int | None = Query(default=None, gt=0),
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin")
    ),
):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        from fastapi import HTTPException

        raise HTTPException(
            status_code=422,
            detail="start_date cannot be later than end_date",
        )

    query = db.query(AuditLog)

    if entity_type:
        query = query.filter(
            AuditLog.entity_type == entity_type.upper()
        )

    if entity_id is not None:
        query = query.filter(
            AuditLog.entity_id == entity_id
        )

    if action:
        query = query.filter(
            AuditLog.action.ilike(f"%{action}%")
        )

    if user_id is not None:
        query = query.filter(
            AuditLog.user_id == user_id
        )

    if start_date is not None:
        query = query.filter(
            AuditLog.created_at >= start_date
        )

    if end_date is not None:
        query = query.filter(
            AuditLog.created_at <= end_date
        )

    return (
        query
        .order_by(AuditLog.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

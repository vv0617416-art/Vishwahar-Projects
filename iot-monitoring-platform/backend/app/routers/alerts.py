
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.alert import Alert
from app.models.alert_history import AlertHistory
from app.schemas.alert import AlertResponse, AlertUpdate


router = APIRouter(
    prefix="/alerts",
    tags=["Alerts"],
)


def require_admin_or_operator(current_user):
    role = str(current_user.role).strip().lower()

    if role not in {"admin", "operator"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Admin or Operator can acknowledge alerts",
        )


@router.get("/", response_model=list[AlertResponse])
def list_alerts(
    alert_status: str | None = Query(default=None, alias="status"),
    severity: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Alert)

    if alert_status is not None:
        allowed_statuses = {"OPEN", "ACKNOWLEDGED", "RESOLVED"}
        if alert_status not in allowed_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid alert status",
            )

        query = query.filter(Alert.status == alert_status)

    if severity is not None:
        allowed_severities = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}
        if severity not in allowed_severities:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid alert severity",
            )

        query = query.filter(Alert.severity == severity)

    return (
        query.order_by(Alert.triggered_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    return alert


@router.patch("/{alert_id}/acknowledge", response_model=AlertResponse)
def acknowledge_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_operator(current_user)

    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    if alert.status != "OPEN":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Only open alerts can be acknowledged",
        )

    previous_status = alert.status
    alert.status = "ACKNOWLEDGED"
    alert.acknowledged_by = current_user.id
    alert.acknowledged_at = datetime.now(timezone.utc)

    history = AlertHistory(
        alert_id=alert.id,
        changed_by=current_user.id,
        previous_status=previous_status,
        new_status=alert.status,
        notes="Alert acknowledged",
    )

    db.add(history)
    db.commit()
    db.refresh(alert)

    return alert


@router.patch("/{alert_id}/resolve", response_model=AlertResponse)
def resolve_alert(
    alert_id: int,
    update_data: AlertUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    if alert.status == "RESOLVED":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Alert is already resolved",
        )

    if update_data.status != "RESOLVED":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Status must be RESOLVED for this endpoint",
        )

    previous_status = alert.status
    alert.status = "RESOLVED"
    alert.resolved_by = current_admin.id
    alert.resolved_at = datetime.now(timezone.utc)
    alert.resolution_notes = update_data.resolution_notes

    history = AlertHistory(
        alert_id=alert.id,
        changed_by=current_admin.id,
        previous_status=previous_status,
        new_status=alert.status,
        notes=update_data.resolution_notes or "Alert resolved",
    )

    db.add(history)
    db.commit()
    db.refresh(alert)

    return alert

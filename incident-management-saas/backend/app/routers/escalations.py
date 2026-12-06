from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.escalation_log import EscalationLog
from app.models.incident import Incident
from app.models.user import User
from app.schemas.escalation import EscalationCreate, EscalationResponse
from app.services.audit_service import create_audit_log
from app.services.notification_service import create_notification

router = APIRouter(prefix="/escalations", tags=["Escalations"])


@router.post("", response_model=EscalationResponse, status_code=201)
def create_escalation(
    payload: EscalationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    incident = db.query(Incident).filter(
        Incident.id == payload.incident_id
    ).first()

    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    if current_user.role == "support_agent":
        assigned_to_agent = incident.assigned_agent_id == current_user.id
        assigned_to_team = (
            current_user.team_id is not None
            and incident.assigned_team_id == current_user.team_id
        )

        if not assigned_to_agent and not assigned_to_team:
            raise HTTPException(status_code=403, detail="Access denied")

    manager = None

    if payload.manager_id is not None:
        manager = db.query(User).filter(
            User.id == payload.manager_id,
            User.role.in_(["manager", "admin"]),
            User.is_active.is_(True),
        ).first()

        if manager is None:
            raise HTTPException(
                status_code=404,
                detail="Active manager or admin not found",
            )

    escalation = EscalationLog(
        incident_id=incident.id,
        manager_id=manager.id if manager else None,
        escalation_type=payload.escalation_type,
        reason=payload.reason,
        notification_status="PENDING",
    )

    db.add(escalation)
    db.flush()

    create_audit_log(
        db=db,
        user_id=current_user.id,
        incident_id=incident.id,
        action="INCIDENT_ESCALATED",
        entity_type="EscalationLog",
        entity_id=escalation.id,
        details=payload.reason,
    )

    if manager:
        create_notification(
            db=db,
            user_id=manager.id,
            incident_id=incident.id,
            title=f"Incident #{incident.id} escalated",
            message=payload.reason,
            notification_type="ESCALATION",
        )

    db.commit()
    db.refresh(escalation)

    return escalation


@router.get("", response_model=list[EscalationResponse])
def list_escalations(
    incident_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    query = db.query(EscalationLog)

    if incident_id is not None:
        query = query.filter(
            EscalationLog.incident_id == incident_id
        )

    if current_user.role == "support_agent":
        query = query.join(
            Incident,
            Incident.id == EscalationLog.incident_id,
        ).filter(
            (Incident.assigned_agent_id == current_user.id)
            | (Incident.assigned_team_id == current_user.team_id)
        )

    return query.order_by(EscalationLog.escalated_at.desc()).all()
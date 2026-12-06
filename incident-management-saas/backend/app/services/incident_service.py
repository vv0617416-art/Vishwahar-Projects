
from datetime import datetime, timezone
from math import ceil

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.models.incident_assignment import IncidentAssignment
from app.models.incident_setting import IncidentSetting
from app.models.incident_status_history import IncidentStatusHistory
from app.models.sla_tracking import SLATracking
from app.models.team import Team
from app.models.user import User
from app.schemas.incident import IncidentCreate

from app.services.sla_service import (
    create_sla_tracking,
    pause_sla,
    resume_sla,
)
from app.services.notification_service import (
    notify_incident_participants,
)
from app.services.audit_service import create_audit_log


VALID_TRANSITIONS = {
    "OPEN": {"ASSIGNED", "CLOSED"},
    "ASSIGNED": {"IN_PROGRESS", "PENDING", "CLOSED"},
    "IN_PROGRESS": {"PENDING", "RESOLVED"},
    "PENDING": {"IN_PROGRESS", "RESOLVED"},
    "RESOLVED": {"CLOSED", "OPEN"},
    "CLOSED": {"OPEN"},
}


def create_incident(
    db: Session,
    payload: IncidentCreate,
    reporter: User,
) -> Incident:
    category = payload.category.strip().upper()
    priority = payload.priority.strip().title()

    valid_category = (
        db.query(IncidentSetting)
        .filter(
            IncidentSetting.setting_type == "category",
            IncidentSetting.name == category,
            IncidentSetting.is_active.is_(True),
        )
        .first()
    )

    if valid_category is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid or inactive category: {category}",
        )

    valid_priority = (
        db.query(IncidentSetting)
        .filter(
            IncidentSetting.setting_type == "priority",
            IncidentSetting.name == priority,
            IncidentSetting.is_active.is_(True),
        )
        .first()
    )

    if valid_priority is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid or inactive priority: {priority}",
        )

    try:
        incident = Incident(
            title=payload.title,
            description=payload.description,
            category=category,
            priority=priority,
            affected_service=payload.affected_service,
            reporter_id=reporter.id,
            status="OPEN",
        )

        db.add(incident)
        db.flush()

        db.add(
            IncidentStatusHistory(
                incident_id=incident.id,
                changed_by_id=reporter.id,
                old_status=None,
                new_status="OPEN",
                reason="Incident created",
            )
        )

        create_sla_tracking(db, incident)

        create_audit_log(
            db=db,
            user_id=reporter.id,
            incident_id=incident.id,
            action="INCIDENT_CREATED",
            entity_type="Incident",
            entity_id=incident.id,
            details=f"Incident created with priority {incident.priority}",
        )

        notify_incident_participants(
            db=db,
            incident=incident,
            title=f"Incident #{incident.id} created",
            message=f"Your incident '{incident.title}' has been created.",
            notification_type="INCIDENT_CREATED",
        )

        db.commit()
        db.refresh(incident)
        return incident

    except Exception:
        db.rollback()
        raise


def get_incident_or_404(
    db: Session,
    incident_id: int,
) -> Incident:
    incident = (
        db.query(Incident)
        .filter(Incident.id == incident_id)
        .first()
    )

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )

    return incident


def list_incidents(
    db: Session,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    incident_status: str | None = None,
    priority: str | None = None,
    category: str | None = None,
    assignee_id: int | None = None,
    reporter_id: int | None = None,
    team_id: int | None = None,
):
    if page < 1 or limit < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Page and limit must be positive",
        )

    query = db.query(Incident)

    # Team isolation:
    # Show incidents assigned to this team or created by
    # a reporter who belongs to this team.
    if team_id is not None:
        query = query.filter(
            or_(
                Incident.assigned_team_id == team_id,
                Incident.reporter.has(
                    User.team_id == team_id
                ),
            )
        )

    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                Incident.title.ilike(term),
                Incident.description.ilike(term),
                Incident.affected_service.ilike(term),
            )
        )

    if incident_status:
        query = query.filter(
            Incident.status == incident_status
        )

    if priority:
        query = query.filter(
            Incident.priority == priority
        )

    if category:
        query = query.filter(
            Incident.category == category
        )

    if assignee_id is not None:
        query = query.filter(
            Incident.assigned_agent_id == assignee_id
        )

    if reporter_id is not None:
        query = query.filter(
            Incident.reporter_id == reporter_id
        )

    total = query.count()
    pages = ceil(total / limit) if total else 0

    items = (
        query.order_by(Incident.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


def assign_incident(
    db: Session,
    incident_id: int,
    assigned_agent_id: int | None,
    assigned_team_id: int | None,
    assigned_by: User,
    reason: str | None = None,
) -> Incident:
    try:
        incident = get_incident_or_404(db, incident_id)

        if assigned_agent_id is None and assigned_team_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Provide an agent ID or a team ID",
            )

        agent = None

        if assigned_agent_id is not None:
            agent = (
                db.query(User)
                .filter(
                    User.id == assigned_agent_id,
                    User.is_active.is_(True),
                    User.role == "support_agent",
                )
                .first()
            )

            if agent is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Active support agent not found",
                )

            if assigned_team_id is not None:
                if agent.team_id != assigned_team_id:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=(
                            "The selected support agent does not "
                            "belong to the selected team"
                        ),
                    )
            else:
                assigned_team_id = agent.team_id

        if assigned_team_id is not None:
            team = (
                db.query(Team)
                .filter(Team.id == assigned_team_id)
                .first()
            )

            if team is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Team not found",
                )

        action = (
            "REASSIGNED"
            if (
                incident.assigned_agent_id is not None
                or incident.assigned_team_id is not None
            )
            else "ASSIGNED"
        )

        # Preserve assignment history.
        previous_assignments = (
            db.query(IncidentAssignment)
            .filter(
                IncidentAssignment.incident_id == incident.id,
                IncidentAssignment.ended_at.is_(None),
            )
            .all()
        )

        now = datetime.now(timezone.utc)

        for assignment in previous_assignments:
            assignment.ended_at = now

        incident.assigned_agent_id = assigned_agent_id
        incident.assigned_team_id = assigned_team_id

        if incident.status == "OPEN":
            old_status = incident.status
            incident.status = "ASSIGNED"

            db.add(
                IncidentStatusHistory(
                    incident_id=incident.id,
                    changed_by_id=assigned_by.id,
                    old_status=old_status,
                    new_status="ASSIGNED",
                    reason="Incident assigned",
                )
            )

        db.add(
            IncidentAssignment(
                incident_id=incident.id,
                assigned_agent_id=assigned_agent_id,
                assigned_team_id=assigned_team_id,
                assigned_by_id=assigned_by.id,
                reason=reason,
                action=action,
            )
        )

        create_audit_log(
            db=db,
            user_id=assigned_by.id,
            incident_id=incident.id,
            action=f"INCIDENT_{action}",
            entity_type="Incident",
            entity_id=incident.id,
            details=reason or "Incident assignment updated",
        )

        notify_incident_participants(
            db=db,
            incident=incident,
            title=f"Incident #{incident.id} assignment updated",
            message=reason or "The incident assignment has been updated.",
            notification_type="INCIDENT_ASSIGNED",
        )

        db.commit()
        db.refresh(incident)
        return incident

    except Exception:
        db.rollback()
        raise


def change_incident_status(
    db: Session,
    incident_id: int,
    new_status: str,
    changed_by: User,
    reason: str | None = None,
) -> Incident:
    try:
        incident = get_incident_or_404(db, incident_id)

        allowed = VALID_TRANSITIONS.get(incident.status, set())

        if new_status not in allowed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Invalid status transition: "
                    f"{incident.status} -> {new_status}"
                ),
            )

        now = datetime.now(timezone.utc)
        old_status = incident.status

        incident.status = new_status

        if new_status in {"IN_PROGRESS", "RESOLVED"}:
            if incident.first_response_at is None:
                incident.first_response_at = now

        if new_status == "RESOLVED":
            incident.resolved_at = now

        if new_status == "CLOSED":
            incident.closed_at = now

        if new_status == "OPEN":
            incident.resolved_at = None
            incident.closed_at = None

        db.add(
            IncidentStatusHistory(
                incident_id=incident.id,
                changed_by_id=changed_by.id,
                old_status=old_status,
                new_status=new_status,
                reason=reason,
            )
        )

        tracking = (
            db.query(SLATracking)
            .filter(SLATracking.incident_id == incident.id)
            .first()
        )

        if tracking is not None:
            if new_status == "PENDING":
                pause_sla(db, incident.id)
            elif new_status == "IN_PROGRESS":
                resume_sla(db, incident.id)

        create_audit_log(
            db=db,
            user_id=changed_by.id,
            incident_id=incident.id,
            action="INCIDENT_STATUS_CHANGED",
            entity_type="Incident",
            entity_id=incident.id,
            details=(
                f"Status changed from {old_status} to {new_status}. "
                f"Reason: {reason or 'Not provided'}"
            ),
        )

        notify_incident_participants(
            db=db,
            incident=incident,
            title=f"Incident #{incident.id} status updated",
            message=f"Status changed from {old_status} to {new_status}.",
            notification_type="INCIDENT_STATUS_CHANGED",
        )

        db.commit()
        db.refresh(incident)
        return incident

    except Exception:
        db.rollback()
        raise

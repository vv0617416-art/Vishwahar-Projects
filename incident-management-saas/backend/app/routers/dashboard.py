
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.incident import Incident
from app.models.sla_tracking import SLATracking
from app.models.user import User

router = APIRouter(tags=["Dashboard and Reports"])

DASHBOARD_ROLES = ("admin", "manager", "support_agent", "reporter")


def get_accessible_incidents(db: Session, current_user: User):
    """
    Admin:
        Can view incidents from all teams.

    Manager / Support Agent:
        Can view incidents belonging to their own team.
        Assigned incidents belong to their assigned team.
        Unassigned incidents belong to their reporter's team.

    Reporter:
        Can view only incidents they reported, within their own team.
    """
    query = db.query(Incident)

    # Admin can access all incidents.
    if current_user.role == "admin":
        return query

    # Non-admin users must belong to a team.
    if current_user.team_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must belong to a team to access dashboard data",
        )

    team_id = current_user.team_id

    # An assigned incident belongs exclusively to its assigned team.
    # An unassigned incident belongs to its reporter's team.
    team_filter = or_(
        Incident.assigned_team_id == team_id,
        (
            (Incident.assigned_team_id.is_(None))
            & Incident.reporter.has(User.team_id == team_id)
        ),
    )

    query = query.filter(team_filter)

    if current_user.role == "reporter":
        query = query.filter(
            Incident.reporter_id == current_user.id
        )

    return query


@router.get("/dashboard/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*DASHBOARD_ROLES)
    ),
):
    query = get_accessible_incidents(db, current_user)

    total_incidents = query.count()

    open_incidents = query.filter(
        Incident.status.in_(
            ["OPEN", "ASSIGNED", "IN_PROGRESS", "PENDING"]
        )
    ).count()

    resolved_incidents = query.filter(
        Incident.status.in_(["RESOLVED", "CLOSED"])
    ).count()

    critical_incidents = query.filter(
        func.lower(Incident.priority) == "critical"
    ).count()

    status_rows = (
        query.with_entities(
            Incident.status,
            func.count(Incident.id),
        )
        .group_by(Incident.status)
        .all()
    )

    priority_rows = (
        query.with_entities(
            Incident.priority,
            func.count(Incident.id),
        )
        .group_by(Incident.priority)
        .all()
    )

    return {
        "total_incidents": total_incidents,
        "open_incidents": open_incidents,
        "resolved_incidents": resolved_incidents,
        "critical_incidents": critical_incidents,
        "status_counts": {
            incident_status: count
            for incident_status, count in status_rows
        },
        "priority_counts": {
            priority: count
            for priority, count in priority_rows
        },
    }


@router.get("/dashboard/sla-report")
def sla_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*DASHBOARD_ROLES)
    ),
):
    accessible_query = get_accessible_incidents(db, current_user)

    accessible_ids = accessible_query.with_entities(Incident.id)

    trackings = (
        db.query(SLATracking)
        .filter(SLATracking.incident_id.in_(accessible_ids))
        .all()
    )

    return {
        "total_tracked_incidents": len(trackings),
        "first_response_breaches": sum(
            1 for item in trackings
            if item.first_response_breached
        ),
        "resolution_breaches": sum(
            1 for item in trackings
            if item.resolution_breached
        ),
        "paused_incidents": sum(
            1 for item in trackings
            if item.is_paused
        ),
    }


@router.get("/dashboard/recent-incidents")
def recent_incidents(
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*DASHBOARD_ROLES)
    ),
):
    query = get_accessible_incidents(db, current_user)

    incidents = (
        query.order_by(Incident.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": item.id,
            "title": item.title,
            "category": getattr(item, "category", None),
            "priority": item.priority,
            "status": item.status,
            "created_at": item.created_at,
            "assigned_agent_id": item.assigned_agent_id,
        }
        for item in incidents
    ]


from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.incident import Incident
from app.models.incident_comment import IncidentComment
from app.models.incident_status_history import IncidentStatusHistory
from app.models.user import User
from app.schemas.incident import (
    IncidentCreate,
    IncidentAssign,
    IncidentResponse,
    IncidentListResponse,
    IncidentStatusUpdate,
)
from app.schemas.comment import CommentCreate, CommentResponse
from app.services.incident_service import (
    create_incident,
    get_incident_or_404,
    list_incidents,
    assign_incident,
    change_incident_status,
)

router = APIRouter(prefix="/incidents", tags=["Incidents"])


def get_incident_team_id(incident: Incident) -> int | None:
    """
    An assigned incident belongs to its assigned team.
    An unassigned incident belongs to its reporter's team.
    """
    if incident.assigned_team_id is not None:
        return incident.assigned_team_id

    reporter = incident.reporter
    if reporter is not None:
        return reporter.team_id

    return None


def ensure_incident_access(incident: Incident, user: User) -> None:
    """Enforce team isolation before accessing an incident."""

    if user.role == "admin":
        return

    incident_team_id = get_incident_team_id(incident)

    # Non-admin users must have a team matching the incident.
    if user.team_id is None or incident_team_id != user.team_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this team's incident",
        )

    if user.role == "reporter":
        if incident.reporter_id == user.id:
            return

    elif user.role == "manager":
        return

    elif user.role == "support_agent":
        # Support agents can access incidents in their own team.
        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to access this incident",
    )


@router.post(
    "",
    response_model=IncidentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    payload: IncidentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # The service records the authenticated user as the reporter.
    # The client must not be trusted to choose another user's identity.
    return create_incident(db, payload, current_user)


@router.get("", response_model=IncidentListResponse)
def get_all(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    incident_status: str | None = Query(default=None, alias="status"),
    priority: str | None = None,
    category: str | None = None,
    assignee_id: int | None = Query(default=None, ge=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reporter_id = None
    team_id = None

    if current_user.role == "admin":
        # Admin can see incidents across all teams.
        pass

    elif current_user.role == "reporter":
        if current_user.team_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You must belong to a team to view incidents",
            )

        team_id = current_user.team_id
        reporter_id = current_user.id

        # Reporters cannot use filters to view another user's incidents.
        assignee_id = None

    elif current_user.role in {"manager", "support_agent"}:
        if current_user.team_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You must belong to a team to view incidents",
            )

        # Both roles can only see their own team's incidents.
        team_id = current_user.team_id

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to list incidents",
        )

    return list_incidents(
        db=db,
        page=page,
        limit=limit,
        search=search,
        incident_status=incident_status,
        priority=priority,
        category=category,
        assignee_id=assignee_id,
        reporter_id=reporter_id,
        team_id=team_id,
    )


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_one(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = get_incident_or_404(db, incident_id)
    ensure_incident_access(incident, current_user)
    return incident


@router.patch(
    "/{incident_id}/assign",
    response_model=IncidentResponse,
)
def assign(
    incident_id: int,
    payload: IncidentAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    incident = get_incident_or_404(db, incident_id)
    ensure_incident_access(incident, current_user)

    if current_user.role == "support_agent":
        if payload.assigned_agent_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Support agents can only assign incidents to themselves",
            )

        if (
            payload.assigned_team_id is not None
            and payload.assigned_team_id != current_user.team_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Support agents can only assign incidents to their own team",
            )

    elif current_user.role == "manager":
        # Managers cannot assign incidents to another team.
        if (
            payload.assigned_team_id is not None
            and payload.assigned_team_id != current_user.team_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Managers can only assign incidents within their own team",
            )

        # If a manager selects an agent, verify that agent belongs
        # to the manager's team before updating the incident.
        if payload.assigned_agent_id is not None:
            target_agent = (
                db.query(User)
                .filter(
                    User.id == payload.assigned_agent_id,
                    User.is_active.is_(True),
                    User.role == "support_agent",
                )
                .first()
            )

            if (
                target_agent is None
                or target_agent.team_id != current_user.team_id
            ):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Managers can only assign incidents to agents in their own team",
                )

    return assign_incident(
        db=db,
        incident_id=incident_id,
        assigned_agent_id=payload.assigned_agent_id,
        assigned_team_id=payload.assigned_team_id,
        assigned_by=current_user,
        reason=payload.reason,
    )


@router.patch(
    "/{incident_id}/status",
    response_model=IncidentResponse,
)
def update_status(
    incident_id: int,
    payload: IncidentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = get_incident_or_404(db, incident_id)
    ensure_incident_access(incident, current_user)

    if current_user.role == "reporter":
        if payload.status not in {"CLOSED", "OPEN"}:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Reporters can only close or reopen their own incidents",
            )

    elif current_user.role == "support_agent":
        if payload.status == "CLOSED":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Support agents cannot close incidents directly",
            )

    return change_incident_status(
        db=db,
        incident_id=incident_id,
        new_status=payload.status,
        changed_by=current_user,
        reason=payload.reason,
    )


@router.post(
    "/{incident_id}/comments",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_comment(
    incident_id: int,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = get_incident_or_404(db, incident_id)
    ensure_incident_access(incident, current_user)

    if payload.is_internal and current_user.role not in {
        "admin",
        "manager",
        "support_agent",
    }:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only support staff can add internal notes",
        )

    comment = IncidentComment(
        incident_id=incident.id,
        user_id=current_user.id,
        content=payload.content,
        is_internal=payload.is_internal,
    )

    db.add(comment)
    db.commit()
    db.refresh(comment)

    return comment


@router.get("/{incident_id}/timeline")
def get_timeline(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = get_incident_or_404(db, incident_id)
    ensure_incident_access(incident, current_user)

    history = (
        db.query(IncidentStatusHistory)
        .filter(IncidentStatusHistory.incident_id == incident_id)
        .order_by(IncidentStatusHistory.changed_at.asc())
        .all()
    )

    comments_query = db.query(IncidentComment).filter(
        IncidentComment.incident_id == incident_id
    )

    # Reporters must not see internal investigation notes.
    if current_user.role == "reporter":
        comments_query = comments_query.filter(
            IncidentComment.is_internal.is_(False)
        )

    comments = comments_query.order_by(
        IncidentComment.created_at.asc()
    ).all()

    return {
        "incident_id": incident_id,
        "status_history": [
            {
                "old_status": item.old_status,
                "new_status": item.new_status,
                "changed_by_id": item.changed_by_id,
                "reason": item.reason,
                "changed_at": item.changed_at,
            }
            for item in history
        ],
        "comments": [
            {
                "id": item.id,
                "user_id": item.user_id,
                "content": item.content,
                "is_internal": item.is_internal,
                "created_at": item.created_at,
            }
            for item in comments
        ],
    }

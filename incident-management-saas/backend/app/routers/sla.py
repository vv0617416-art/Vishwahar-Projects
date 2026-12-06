from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.incident import Incident
from app.models.sla_policy import SLAPolicy
from app.models.sla_tracking import SLATracking
from app.models.user import User
from app.schemas.sla import (
    SLAPolicyCreate,
    SLAPolicyUpdate,
    SLAPolicyResponse,
    SLATrackingResponse,
)
from app.services.sla_service import check_sla_breaches

router = APIRouter(prefix="/sla", tags=["SLA Management"])


# --------------------------------------------------
# INCIDENT SLA ACCESS CONTROL
# --------------------------------------------------
def ensure_sla_incident_access(
    incident: Incident,
    user: User,
) -> None:
    """Restrict SLA access based on user role and team."""

    # Admin can access all incidents.
    if user.role == "admin":
        return

    # Reporter can access only incidents created by them.
    if user.role == "reporter":
        if incident.reporter_id == user.id:
            return

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access SLA details for incidents you created",
        )

    # Manager can access incidents assigned to their team
    # or reported by a user belonging to their team.
    if user.role == "manager":
        if user.team_id is not None and (
            incident.assigned_team_id == user.team_id
            or (
                incident.reporter is not None
                and incident.reporter.team_id == user.team_id
            )
        ):
            return

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access SLA details for incidents belonging to your team",
        )

    # Support agent can access their team's incidents
    # or incidents directly assigned to them within their team.
    if user.role == "support_agent":
        if user.team_id is not None and (
            incident.assigned_team_id == user.team_id
            or (
                incident.reporter is not None
                and incident.reporter.team_id == user.team_id
            )
        ):
            return

        if (
            incident.assigned_agent_id == user.id
            and (
                user.team_id is None
                or incident.assigned_team_id == user.team_id
            )
        ):
            return

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access SLA details for incidents assigned to you or belonging to your team",
        )

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to access this incident SLA",
    )


# --------------------------------------------------
# CREATE SLA POLICY
# --------------------------------------------------
@router.post(
    "/policies",
    response_model=SLAPolicyResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_sla_policy(
    payload: SLAPolicyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    existing = (
        db.query(SLAPolicy)
        .filter(SLAPolicy.priority == payload.priority)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An SLA policy already exists for this priority",
        )

    policy = SLAPolicy(**payload.model_dump())

    db.add(policy)
    db.commit()
    db.refresh(policy)

    return policy


# --------------------------------------------------
# LIST SLA POLICIES
# --------------------------------------------------
@router.get(
    "/policies",
    response_model=list[SLAPolicyResponse],
)
def list_sla_policies(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    return (
        db.query(SLAPolicy)
        .order_by(SLAPolicy.id.asc())
        .all()
    )


# --------------------------------------------------
# GET SLA POLICY
# --------------------------------------------------
@router.get(
    "/policies/{policy_id}",
    response_model=SLAPolicyResponse,
)
def get_sla_policy(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    policy = (
        db.query(SLAPolicy)
        .filter(SLAPolicy.id == policy_id)
        .first()
    )

    if policy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA policy not found",
        )

    return policy


# --------------------------------------------------
# UPDATE SLA POLICY
# --------------------------------------------------
@router.patch(
    "/policies/{policy_id}",
    response_model=SLAPolicyResponse,
)
def update_sla_policy(
    policy_id: int,
    payload: SLAPolicyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    policy = (
        db.query(SLAPolicy)
        .filter(SLAPolicy.id == policy_id)
        .first()
    )

    if policy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA policy not found",
        )

    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(policy, field, value)

    db.commit()
    db.refresh(policy)

    return policy


# --------------------------------------------------
# DELETE SLA POLICY
# --------------------------------------------------
@router.delete(
    "/policies/{policy_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_sla_policy(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    policy = (
        db.query(SLAPolicy)
        .filter(SLAPolicy.id == policy_id)
        .first()
    )

    if policy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA policy not found",
        )

    tracking_exists = (
        db.query(SLATracking)
        .filter(SLATracking.sla_policy_id == policy_id)
        .first()
    )

    if tracking_exists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This policy is in use and cannot be deleted",
        )

    db.delete(policy)
    db.commit()

    return None


# --------------------------------------------------
# GET INCIDENT SLA
# --------------------------------------------------
@router.get(
    "/incidents/{incident_id}",
    response_model=SLATrackingResponse,
)
def get_incident_sla(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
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

    # Verify permissions before returning SLA information.
    ensure_sla_incident_access(incident, current_user)

    tracking = (
        db.query(SLATracking)
        .filter(SLATracking.incident_id == incident_id)
        .first()
    )

    if tracking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA tracking not found for this incident",
        )

    return tracking


# --------------------------------------------------
# CHECK SLA BREACHES
# --------------------------------------------------
@router.post("/check-breaches")
def run_sla_breach_check(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    breached = check_sla_breaches(db)

    return {
        "message": "SLA breach check completed",
        "breached_count": len(breached),
        "incident_ids": [
            tracking.incident_id
            for tracking in breached
        ],
    }
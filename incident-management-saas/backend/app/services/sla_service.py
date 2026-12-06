from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.models.sla_policy import SLAPolicy
from app.models.sla_tracking import SLATracking


def get_active_sla_policy(
    db: Session,
    priority: str,
) -> SLAPolicy:
    policy = (
        db.query(SLAPolicy)
        .filter(
            SLAPolicy.priority == priority,
            SLAPolicy.is_active.is_(True),
        )
        .first()
    )

    if policy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active SLA policy found for {priority} priority",
        )

    return policy


def create_sla_tracking(
    db: Session,
    incident: Incident,
) -> SLATracking:
    existing = (
        db.query(SLATracking)
        .filter(SLATracking.incident_id == incident.id)
        .first()
    )

    if existing:
        return existing

    policy = get_active_sla_policy(db, incident.priority)
    now = datetime.now(timezone.utc)

    tracking = SLATracking(
        incident_id=incident.id,
        sla_policy_id=policy.id,
        first_response_deadline=now + timedelta(
            minutes=policy.first_response_minutes
        ),
        resolution_deadline=now + timedelta(
            minutes=policy.resolution_minutes
        ),
        first_response_breached=False,
        resolution_breached=False,
        is_paused=False,
        paused_at=None,
        total_paused_seconds=0,
    )

    db.add(tracking)
    db.flush()

    return tracking


def pause_sla(
    db: Session,
    incident_id: int,
) -> SLATracking:
    tracking = (
        db.query(SLATracking)
        .filter(SLATracking.incident_id == incident_id)
        .first()
    )

    if tracking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA tracking not found",
        )

    if not tracking.sla_policy.exclude_pending_time:
        return tracking

    if not tracking.is_paused:
        tracking.is_paused = True
        tracking.paused_at = datetime.now(timezone.utc)
        db.flush()

    return tracking


def resume_sla(
    db: Session,
    incident_id: int,
) -> SLATracking:
    tracking = (
        db.query(SLATracking)
        .filter(SLATracking.incident_id == incident_id)
        .first()
    )

    if tracking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SLA tracking not found",
        )

    if tracking.is_paused and tracking.paused_at:
        now = datetime.now(timezone.utc)

        paused_at = tracking.paused_at

        if paused_at.tzinfo is None:
            paused_at = paused_at.replace(tzinfo=timezone.utc)

        paused_seconds = max(
            0,
            int((now - paused_at).total_seconds()),
        )

        tracking.total_paused_seconds += paused_seconds

        tracking.first_response_deadline += timedelta(
            seconds=paused_seconds
        )

        tracking.resolution_deadline += timedelta(
            seconds=paused_seconds
        )

        tracking.is_paused = False
        tracking.paused_at = None

        db.flush()

    return tracking


def check_sla_breaches(
    db: Session,
) -> list[SLATracking]:
    now = datetime.now(timezone.utc)

    trackings = (
        db.query(SLATracking)
        .filter(SLATracking.is_paused.is_(False))
        .all()
    )

    breached = []

    for tracking in trackings:
        incident = tracking.incident

        if incident.status in {"RESOLVED", "CLOSED"}:
            continue

        first_response_at = incident.first_response_at

        if (
            first_response_at is None
            and now > tracking.first_response_deadline
            and not tracking.first_response_breached
        ):
            tracking.first_response_breached = True
            breached.append(tracking)

        if (
            now > tracking.resolution_deadline
            and not tracking.resolution_breached
        ):
            tracking.resolution_breached = True

            if tracking not in breached:
                breached.append(tracking)

    db.flush()

    return breached
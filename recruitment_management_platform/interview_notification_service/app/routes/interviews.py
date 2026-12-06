import httpx
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import require_roles
from app.db.database import get_db
from app.models.interview import Interview
from app.models.notification import Notification
from app.schemas.interview import (
    InterviewCreate,
    InterviewReschedule,
    InterviewResponse,
)

router = APIRouter(prefix="/interviews", tags=["Interviews"])


def get_accessible_application(application_id: int, user):
    try:
        response = httpx.get(
            f"{settings.APPLICATION_SERVICE_URL}/applications/",
            headers={"Authorization": f"Bearer {user['token']}"},
            timeout=5.0,
        )
        response.raise_for_status()
        applications = response.json()
    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify application with Application Service",
        )

    for application in applications:
        if application["id"] == application_id:
            return application

    raise HTTPException(
        status_code=404,
        detail="Application not found or you cannot manage it",
    )


def create_notification(db, candidate_id, interview_id, message):
    notification = Notification(
        candidate_id=candidate_id,
        interview_id=interview_id,
        message=message,
    )
    db.add(notification)


@router.post(
    "/",
    response_model=InterviewResponse,
    status_code=status.HTTP_201_CREATED,
)
def schedule_interview(
    data: InterviewCreate,
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    if data.scheduled_at <= datetime.now():
        raise HTTPException(
            status_code=422,
            detail="Interview time must be in the future",
        )

    application = get_accessible_application(data.application_id, user)

    interview = Interview(
        application_id=application["id"],
        candidate_id=application["candidate_id"],
        recruiter_id=user["id"],
        scheduled_at=data.scheduled_at,
        meeting_link=data.meeting_link,
        status="Scheduled",
    )

    db.add(interview)
    db.flush()

    create_notification(
        db,
        interview.candidate_id,
        interview.id,
        f"An interview has been scheduled for your application #{interview.application_id} at {interview.scheduled_at}.",
    )

    db.commit()
    db.refresh(interview)

    return interview


@router.get("/my", response_model=list[InterviewResponse])
def get_my_interviews(
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    return (
        db.query(Interview)
        .filter(Interview.candidate_id == user["id"])
        .order_by(Interview.scheduled_at.desc())
        .all()
    )


@router.get("/", response_model=list[InterviewResponse])
def get_managed_interviews(
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    query = db.query(Interview)

    if user["role"] == "Recruiter":
        query = query.filter(Interview.recruiter_id == user["id"])

    return query.order_by(Interview.scheduled_at.desc()).all()


@router.patch("/{interview_id}/reschedule", response_model=InterviewResponse)
def reschedule_interview(
    interview_id: int,
    data: InterviewReschedule,
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id)
        .first()
    )

    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    if user["role"] == "Recruiter" and interview.recruiter_id != user["id"]:
        raise HTTPException(status_code=403, detail="You cannot manage this interview")

    if interview.status == "Cancelled":
        raise HTTPException(status_code=409, detail="Cancelled interviews cannot be rescheduled")

    if data.scheduled_at <= datetime.now():
        raise HTTPException(status_code=422, detail="Interview time must be in the future")

    interview.scheduled_at = data.scheduled_at
    interview.meeting_link = data.meeting_link
    interview.status = "Rescheduled"

    create_notification(
        db,
        interview.candidate_id,
        interview.id,
        f"Your interview for application #{interview.application_id} has been rescheduled to {interview.scheduled_at}.",
    )

    db.commit()
    db.refresh(interview)

    return interview


@router.patch("/{interview_id}/cancel", response_model=InterviewResponse)
def cancel_interview(
    interview_id: int,
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id)
        .first()
    )

    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    if user["role"] == "Recruiter" and interview.recruiter_id != user["id"]:
        raise HTTPException(status_code=403, detail="You cannot manage this interview")

    if interview.status == "Cancelled":
        raise HTTPException(status_code=409, detail="Interview is already cancelled")

    interview.status = "Cancelled"

    create_notification(
        db,
        interview.candidate_id,
        interview.id,
        f"Your interview for application #{interview.application_id} has been cancelled.",
    )

    db.commit()
    db.refresh(interview)

    return interview
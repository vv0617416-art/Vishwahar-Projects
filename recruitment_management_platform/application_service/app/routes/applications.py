import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import require_roles
from app.db.database import get_db
from app.models.application import JobApplication
from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStatusUpdate,
)

router = APIRouter(prefix="/applications", tags=["Applications"])


def get_managed_job_ids(user):
    """Get job IDs the current Admin or Recruiter is allowed to manage."""
    try:
        response = httpx.get(
            f"{settings.JOB_SERVICE_URL}/jobs/manage",
            headers={"Authorization": f"Bearer {user['token']}"},
            timeout=5.0,
        )
        response.raise_for_status()
        jobs = response.json()

        return {job["id"] for job in jobs}

    except (httpx.HTTPError, ValueError, KeyError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to verify job permissions with Job Service",
        )


@router.post(
    "/",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
def apply_for_job(
    data: ApplicationCreate,
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    # The Job Service returns this job only if it is published.
    try:
        response = httpx.get(
            f"{settings.JOB_SERVICE_URL}/jobs/{data.job_id}",
            timeout=5.0,
        )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Job Service is unavailable",
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Published job not found",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify the job",
        )

    existing = (
        db.query(JobApplication)
        .filter(
            JobApplication.candidate_id == user["id"],
            JobApplication.job_id == data.job_id,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job",
        )

    application = JobApplication(
        candidate_id=user["id"],
        job_id=data.job_id,
        status="Applied",
    )

    db.add(application)

    try:
        db.commit()
        db.refresh(application)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job",
        )

    return application


@router.get("/my", response_model=list[ApplicationResponse])
def get_my_applications(
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    return (
        db.query(JobApplication)
        .filter(JobApplication.candidate_id == user["id"])
        .order_by(JobApplication.id.desc())
        .all()
    )


@router.get("/", response_model=list[ApplicationResponse])
def get_job_applications(
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    query = db.query(JobApplication)

    if user["role"] == "Recruiter":
        managed_job_ids = get_managed_job_ids(user)

        if not managed_job_ids:
            return []

        query = query.filter(JobApplication.job_id.in_(managed_job_ids))

    return query.order_by(JobApplication.id.desc()).all()


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    user=Depends(require_roles("Admin", "Recruiter")),
    db: Session = Depends(get_db),
):
    application = (
        db.query(JobApplication)
        .filter(JobApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found",
        )

    if user["role"] == "Recruiter":
        managed_job_ids = get_managed_job_ids(user)

        if application.job_id not in managed_job_ids:
            raise HTTPException(
                status_code=403,
                detail="You cannot update applications for this job",
            )

    application.status = data.status

    db.commit()
    db.refresh(application)

    return application
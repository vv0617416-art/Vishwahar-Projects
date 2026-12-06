from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.job import Job
from app.models.user import User
from app.models.subscription import Subscription

from app.schemas.job import (
    JobCreate,
    JobUpdate,
    JobResponse,
)

from app.core.dependencies import require_role


router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"],
)


@router.post(
    "/",
    response_model=JobResponse,
)
def create_job(
    job: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to any organization",
        )

    
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.organization_id
            == current_user.organization_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No subscription found for this organization",
        )

    
    if subscription.status.lower() != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization subscription is not active",
        )

    
    if subscription.plan.lower() == "free":
        job_count = (
            db.query(Job)
            .filter(
                Job.organization_id
                == current_user.organization_id
            )
            .count()
        )

        if job_count >= 5:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "Free plan allows maximum 5 job postings. "
                    "Upgrade to Pro plan for unlimited jobs."
                ),
            )

    
    new_job = Job(
        organization_id=current_user.organization_id,
        recruiter_id=current_user.id,
        title=job.title,
        description=job.description,
        location=job.location,
        salary_range=job.salary_range,
        employment_type=job.employment_type,
        status="Open",
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return new_job




@router.get(
    "/",
    response_model=list[JobResponse],
)
def get_all_jobs(
    db: Session = Depends(get_db),
):
    return db.query(Job).all()



@router.get(
    "/{job_id}",
    response_model=JobResponse,
)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
):
    job = (
        db.query(Job)
        .filter(Job.id == job_id)
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    return job




@router.put(
    "/{job_id}",
    response_model=JobResponse,
)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    job = (
        db.query(Job)
        .filter(Job.id == job_id)
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

   
    if job.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can update only jobs from your organization",
        )

    update_data = job_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)

    return job




@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    job = (
        db.query(Job)
        .filter(Job.id == job_id)
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    if job.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can delete only jobs from your organization",
        )

    db.delete(job)
    db.commit()

    return {
        "message": "Job deleted successfully"
    }
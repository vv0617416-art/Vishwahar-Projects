from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.job import Job
from app.models.job_application import JobApplication
from app.models.interview import Interview
from app.models.subscription import Subscription

from app.schemas.analytics import AnalyticsResponse

from app.core.dependencies import require_role


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics Dashboard"],
)


@router.get(
    "/dashboard",
    response_model=AnalyticsResponse,
)
def get_analytics_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("company_admin", "hr_manager")
    ),
):


    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to any organization",
        )

    organization_id = current_user.organization_id



    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.organization_id == organization_id
        )
        .first()
    )

    if subscription is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    if subscription.status.lower() != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization subscription is not active",
        )

    if subscription.plan.lower() != "pro":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Analytics dashboard is available only for Pro plan. "
                "Upgrade to Pro to access analytics."
            ),
        )



    total_jobs = (
        db.query(Job)
        .filter(
            Job.organization_id == organization_id
        )
        .count()
    )


    open_jobs = (
        db.query(Job)
        .filter(
            Job.organization_id == organization_id,
            Job.status == "Open",
        )
        .count()
    )


    total_applications = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            Job.organization_id == organization_id
        )
        .count()
    )

 

    shortlisted_candidates = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            Job.organization_id == organization_id,
            JobApplication.status == "Shortlisted",
        )
        .count()
    )



    interviews_scheduled = (
        db.query(Interview)
        .join(
            JobApplication,
            Interview.application_id == JobApplication.id,
        )
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            Job.organization_id == organization_id
        )
        .count()
    )



    selected_candidates = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            Job.organization_id == organization_id,
            JobApplication.status == "Selected",
        )
        .count()
    )


    total_recruiters = (
        db.query(User)
        .filter(
            User.organization_id == organization_id,
            User.role == "recruiter",
        )
        .count()
    )

    return {
        "total_jobs": total_jobs,
        "open_jobs": open_jobs,
        "total_applications": total_applications,
        "shortlisted_candidates": shortlisted_candidates,
        "interviews_scheduled": interviews_scheduled,
        "selected_candidates": selected_candidates,
        "total_recruiters": total_recruiters,
    }
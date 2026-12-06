from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.job_application import JobApplication
from app.models.job import Job
from app.models.user import User
from app.models.subscription import Subscription
from app.core.dependencies import require_role
from app.services.email_service import send_email

from app.schemas.job_application import (
    JobApplicationCreate,
    JobApplicationUpdate,
    JobApplicationResponse,
)


router = APIRouter(
    prefix="/job-applications",
    tags=["Job Applications"],
)




@router.post(
    "/",
    response_model=JobApplicationResponse,
)
def apply_job(
    application: JobApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    
    job = (
        db.query(Job)
        .filter(Job.id == application.job_id)
        .first()
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    
    if job.status.lower() != "open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This job is not open for applications",
        )

    existing_application = (
        db.query(JobApplication)
        .filter(
            JobApplication.job_id == application.job_id,
            JobApplication.candidate_id == current_user.id,
        )
        .first()
    )

    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied for this job",
        )

    
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.organization_id == job.organization_id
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
        application_count = (
            db.query(JobApplication)
            .join(
                Job,
                JobApplication.job_id == Job.id,
            )
            .filter(
                Job.organization_id == job.organization_id
            )
            .count()
        )

        if application_count >= 100:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "Free plan allows maximum 100 job applications. "
                    "Upgrade to Pro plan for unlimited applications."
                ),
            )

   
    new_application = JobApplication(
        job_id=application.job_id,
        candidate_id=current_user.id,
        status="Applied",
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application




@router.get(
    "/",
    response_model=list[JobApplicationResponse],
)
def get_all_applications(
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

    applications = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            Job.organization_id == current_user.organization_id
        )
        .all()
    )

    return applications



@router.get(
    "/my-applications",
    response_model=list[JobApplicationResponse],
)
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    applications = (
        db.query(JobApplication)
        .filter(
            JobApplication.candidate_id == current_user.id
        )
        .all()
    )

    return applications




@router.get(
    "/{application_id}",
    response_model=JobApplicationResponse,
)
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    application = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            JobApplication.id == application_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Application not found or does not belong "
                "to your organization"
            ),
        )

    return application




@router.put(
    "/{application_id}",
    response_model=JobApplicationResponse,
)
def update_application_status(
    application_id: int,
    application_data: JobApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    application = (
        db.query(JobApplication)
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            JobApplication.id == application_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Application not found or does not belong "
                "to your organization"
            ),
        )

    allowed_statuses = [
        "Applied",
        "Shortlisted",
        "Interview Scheduled",
        "Interview Completed",
        "Selected",
        "Rejected",
        "Offer Sent",
        "Offer Accepted",
        "Offer Declined",
    ]

    if (
        application_data.status is not None
        and application_data.status not in allowed_statuses
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Invalid application status. "
                f"Allowed statuses: {', '.join(allowed_statuses)}"
            ),
        )

    update_data = application_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(application, key, value)

    db.commit()
    db.refresh(application)

    # Send email when candidate is shortlisted
    if application_data.status == "Shortlisted":

        candidate = (
            db.query(User)
            .filter(
                User.id == application.candidate_id
            )
            .first()
        )

        if candidate:
            subject = "Application Shortlisted - HR Recruitment SaaS"

            body = f"""
Hello {candidate.name},

Congratulations!

Your job application has been shortlisted successfully.

Application ID: {application.id}
Job ID: {application.job_id}
Status: {application.status}

Our recruitment team will contact you regarding the next steps.

Best regards,
HR Recruitment Team
"""

            send_email(
                to_email=candidate.email,
                subject=subject,
                body=body,
            )

    return application




@router.delete("/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    application = (
        db.query(JobApplication)
        .filter(JobApplication.id == application_id)
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )

    
    if application.candidate_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can delete only your own application",
        )

    db.delete(application)
    db.commit()

    return {
        "message": "Application deleted successfully"
    }
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.interview import Interview
from app.models.job_application import JobApplication
from app.models.job import Job
from app.models.user import User

from app.schemas.interview import (
    InterviewCreate,
    InterviewUpdate,
    InterviewResponse,
)

from app.core.dependencies import require_role
from app.services.email_service import send_email


router = APIRouter(
    prefix="/interviews",
    tags=["Interviews"],
)




@router.post(
    "/",
    response_model=InterviewResponse,
)
def schedule_interview(
    interview_data: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    
    application = (
        db.query(JobApplication)
        .filter(
            JobApplication.id == interview_data.application_id
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found",
        )

    
    if application.status.lower() != "shortlisted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Interview can be scheduled only for "
                "shortlisted candidates"
            ),
        )

    
    interviewer = (
        db.query(User)
        .filter(User.id == interview_data.interviewer_id)
        .first()
    )

    if interviewer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interviewer not found",
        )

  
    if interviewer.role not in ["recruiter", "hr_manager"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Interviewer must be a recruiter "
                "or HR manager"
            ),
        )

    
    existing_application_interview = (
        db.query(Interview)
        .filter(
            Interview.application_id
            == interview_data.application_id,
            Interview.status == "Scheduled",
        )
        .first()
    )

    if existing_application_interview:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "An interview is already scheduled "
                "for this application"
            ),
        )

    
    overlapping_interview = (
        db.query(Interview)
        .filter(
            Interview.interviewer_id
            == interview_data.interviewer_id,
            Interview.interview_date
            == interview_data.interview_date,
            Interview.status == "Scheduled",
        )
        .first()
    )

    if overlapping_interview:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "This interviewer already has an interview "
                "scheduled at this date and time"
            ),
        )

    
    new_interview = Interview(
        application_id=interview_data.application_id,
        interviewer_id=interview_data.interviewer_id,
        interview_date=interview_data.interview_date,
        meeting_link=interview_data.meeting_link,
        status="Scheduled",
    )

    db.add(new_interview)

   
    application.status = "Interview Scheduled"

    db.commit()
    db.refresh(new_interview)


    candidate = (
        db.query(User)
        .filter(
            User.id == application.candidate_id
        )
        .first()
    )

   
    if candidate:
        subject = "Interview Scheduled - HR Recruitment SaaS"

        body = f"""
Hello {candidate.name},

Your interview has been scheduled successfully.

Interview Date: {new_interview.interview_date}
Meeting Link: {new_interview.meeting_link}
Status: {new_interview.status}

Please be available at the scheduled time.

Best regards,
HR Recruitment Team
"""

        send_email(
            to_email=candidate.email,
            subject=subject,
            body=body,
        )

    return new_interview




@router.get(
    "/",
    response_model=list[InterviewResponse],
)
def get_all_interviews(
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

    interviews = (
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
            Job.organization_id == current_user.organization_id
        )
        .all()
    )

    return interviews




@router.get(
    "/{interview_id}",
    response_model=InterviewResponse,
)
def get_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    interview = (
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
            Interview.id == interview_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Interview not found or does not belong "
                "to your organization"
            ),
        )

    return interview




@router.put(
    "/{interview_id}",
    response_model=InterviewResponse,
)
def update_interview(
    interview_id: int,
    interview_data: InterviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    interview = (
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
            Interview.id == interview_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Interview not found or does not belong "
                "to your organization"
            ),
        )

  
    if (
        interview_data.interview_date is not None
        and interview_data.interview_date
        != interview.interview_date
    ):
        overlapping_interview = (
            db.query(Interview)
            .filter(
                Interview.interviewer_id
                == interview.interviewer_id,
                Interview.interview_date
                == interview_data.interview_date,
                Interview.status == "Scheduled",
                Interview.id != interview_id,
            )
            .first()
        )

        if overlapping_interview:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "This interviewer already has an interview "
                    "scheduled at this date and time"
                ),
            )

    update_data = interview_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(interview, key, value)

 
    if interview_data.status == "Completed":
        application = (
            db.query(JobApplication)
            .filter(
                JobApplication.id == interview.application_id
            )
            .first()
        )

        if application:
            application.status = "Interview Completed"

    db.commit()
    db.refresh(interview)

    return interview




@router.delete("/{interview_id}")
def delete_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    interview = (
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
            Interview.id == interview_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Interview not found or does not belong "
                "to your organization"
            ),
        )

    db.delete(interview)
    db.commit()

    return {
        "message": "Interview deleted successfully"
    }
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.offer_letter import OfferLetter
from app.models.job_application import JobApplication
from app.models.interview import Interview
from app.models.user import User
from app.models.job import Job
from app.models.organization import Organization

from app.schemas.offer_letter import (
    OfferLetterCreate,
    OfferLetterUpdate,
    OfferLetterResponse,
)

from app.core.dependencies import require_role
from app.services.pdf_service import generate_offer_letter_pdf
from app.services.email_service import send_email
import os

from fastapi.responses import FileResponse

router = APIRouter(
    prefix="/offer-letters",
    tags=["Offer Letters"],
)




@router.post(
    "/",
    response_model=OfferLetterResponse,
)
def create_offer_letter(
    offer_data: OfferLetterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
   
    application = (
        db.query(JobApplication)
        .filter(
            JobApplication.id == offer_data.application_id
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found",
        )

    
    interview = (
        db.query(Interview)
        .filter(
            Interview.application_id == offer_data.application_id,
            Interview.status == "Completed",
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Offer letter can only be generated "
                "after a completed interview"
            ),
        )

    existing_offer = (
        db.query(OfferLetter)
        .filter(
            OfferLetter.application_id
            == offer_data.application_id
        )
        .first()
    )

    if existing_offer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Offer letter already exists for this application",
        )


    candidate = (
        db.query(User)
        .filter(User.id == application.candidate_id)
        .first()
    )

    if candidate is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate not found",
        )

    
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


    organization = (
        db.query(Organization)
        .filter(Organization.id == job.organization_id)
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    
    pdf_path = generate_offer_letter_pdf(
        candidate_name=candidate.name,
        company_name=organization.company_name,
        job_title=job.title,
        salary=offer_data.salary,
        joining_date=offer_data.joining_date,
    )

    
    new_offer = OfferLetter(
        application_id=offer_data.application_id,
        offer_pdf=pdf_path,
        salary=offer_data.salary,
        joining_date=offer_data.joining_date,
        status="Offer Sent",
    )

    db.add(new_offer)

    
    application.status = "Offer Sent"

    db.commit()
    db.refresh(new_offer)

    
    if candidate:
        subject = "Offer Letter Received - HR Recruitment SaaS"

        body = f"""
Hello {candidate.name},

Congratulations!

We are pleased to inform you that you have received an offer letter.

Offer Details:

Application ID: {application.id}
Salary: {new_offer.salary}
Joining Date: {new_offer.joining_date}
Status: {new_offer.status}

Please login to your account to view, download, accept, or decline the offer letter.

Best regards,
HR Recruitment Team
"""

        send_email(
            to_email=candidate.email,
            subject=subject,
            body=body,
        )

    return new_offer




@router.get(
    "/",
    response_model=list[OfferLetterResponse],
)
def get_all_offer_letters(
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

    offers = (
        db.query(OfferLetter)
        .join(
            JobApplication,
            OfferLetter.application_id == JobApplication.id,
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

    return offers




@router.get(
    "/my-offers",
    response_model=list[OfferLetterResponse],
)
def get_my_offers(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    offers = (
        db.query(OfferLetter)
        .join(
            JobApplication,
            OfferLetter.application_id
            == JobApplication.id,
        )
        .filter(
            JobApplication.candidate_id
            == current_user.id
        )
        .all()
    )

    return offers




@router.get("/{offer_id}/download")
def download_offer_letter(
    offer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate", "recruiter", "hr_manager")
    ),
):

    offer = (
        db.query(OfferLetter)
        .filter(OfferLetter.id == offer_id)
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Offer letter not found",
        )

    
    if not offer.offer_pdf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Offer letter PDF not generated",
        )


    if current_user.role == "candidate":
        application = (
            db.query(JobApplication)
            .filter(
                JobApplication.id == offer.application_id
            )
            .first()
        )

        if application is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job application not found",
            )

        if application.candidate_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can download only your own offer letter",
            )

    
    if not os.path.isfile(offer.offer_pdf):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF file not found on server",
        )

    return FileResponse(
        path=offer.offer_pdf,
        media_type="application/pdf",
        filename=os.path.basename(offer.offer_pdf),
    )




@router.get(
    "/{offer_id}",
    response_model=OfferLetterResponse,
)
def get_offer_letter(
    offer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    offer = (
        db.query(OfferLetter)
        .join(
            JobApplication,
            OfferLetter.application_id == JobApplication.id,
        )
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            OfferLetter.id == offer_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Offer letter not found or does not belong "
                "to your organization"
            ),
        )

    return offer




@router.put(
    "/{offer_id}",
    response_model=OfferLetterResponse,
)
def update_offer_letter(
    offer_id: int,
    offer_data: OfferLetterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    offer = (
        db.query(OfferLetter)
        .join(
            JobApplication,
            OfferLetter.application_id == JobApplication.id,
        )
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            OfferLetter.id == offer_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Offer letter not found or does not belong "
                "to your organization"
            ),
        )

    update_data = offer_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(offer, key, value)

    db.commit()
    db.refresh(offer)

    return offer




@router.put(
    "/{offer_id}/accept",
    response_model=OfferLetterResponse,
)
def accept_offer(
    offer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    offer = (
        db.query(OfferLetter)
        .filter(OfferLetter.id == offer_id)
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Offer letter not found",
        )

    application = (
        db.query(JobApplication)
        .filter(
            JobApplication.id == offer.application_id
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found",
        )

    
    if application.candidate_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only accept your own offer",
        )

    # Prevent changing an already finalized offer
    if offer.status in ["Offer Accepted", "Offer Declined"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This offer has already been finalized",
        )

    offer.status = "Offer Accepted"
    application.status = "Offer Accepted"

    db.commit()
    db.refresh(offer)

    # Send notification email to HR
    subject = "Candidate Accepted Offer - HR Recruitment SaaS"

    body = f"""
Hello HR Team,

The candidate has accepted the offer letter.

Candidate Name: {current_user.name}
Candidate Email: {current_user.email}
Application ID: {application.id}
Offer ID: {offer.id}
Status: {offer.status}

Best regards,
HR Recruitment SaaS
"""

    send_email(
        to_email=os.getenv("SMTP_USER"),
        subject=subject,
        body=body,
    )

    return offer




@router.put(
    "/{offer_id}/decline",
    response_model=OfferLetterResponse,
)
def decline_offer(
    offer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("candidate")
    ),
):
    offer = (
        db.query(OfferLetter)
        .filter(OfferLetter.id == offer_id)
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Offer letter not found",
        )

    application = (
        db.query(JobApplication)
        .filter(
            JobApplication.id == offer.application_id
        )
        .first()
    )

    if application is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found",
        )

    
    if application.candidate_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only decline your own offer",
        )

  
    if offer.status in ["Offer Accepted", "Offer Declined"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This offer has already been finalized",
        )

    offer.status = "Offer Declined"
    application.status = "Offer Declined"

    db.commit()
    db.refresh(offer)

    
    subject = "Candidate Declined Offer - HR Recruitment SaaS"

    body = f"""
Hello HR Team,

The candidate has declined the offer letter.

Candidate Name: {current_user.name}
Candidate Email: {current_user.email}
Application ID: {application.id}
Offer ID: {offer.id}
Status: {offer.status}

Best regards,
HR Recruitment SaaS
"""

    send_email(
        to_email=os.getenv("SMTP_USER"),
        subject=subject,
        body=body,
    )

    return offer




@router.delete("/{offer_id}")
def delete_offer_letter(
    offer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("recruiter", "hr_manager")
    ),
):
    offer = (
        db.query(OfferLetter)
        .join(
            JobApplication,
            OfferLetter.application_id == JobApplication.id,
        )
        .join(
            Job,
            JobApplication.job_id == Job.id,
        )
        .filter(
            OfferLetter.id == offer_id,
            Job.organization_id == current_user.organization_id,
        )
        .first()
    )

    if offer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Offer letter not found or does not belong "
                "to your organization"
            ),
        )

    db.delete(offer)
    db.commit()

    return {
        "message": "Offer letter deleted successfully"
    }
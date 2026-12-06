from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.property import Property
from app.models.rental_application import RentalApplication
from app.models.user import User
from typing import List
from app.schemas.rental_application import (
    RentalApplicationCreate,
    RentalApplicationResponse,
)

from app.core.security import require_role
from app.services.email_service import send_email
import asyncio

router = APIRouter(
    prefix="/applications",
    tags=["Rental Applications"]
)


@router.post(
    "/",
    response_model=RentalApplicationResponse,
    status_code=status.HTTP_201_CREATED
)
def apply_for_rental(
    application: RentalApplicationCreate,
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    
    property = db.query(Property).filter(
        Property.id == application.property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found."
        )

    
    if property.status != "available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Property is not available for rent."
        )

    
    existing_application = db.query(RentalApplication).filter(
        RentalApplication.property_id == application.property_id,
        RentalApplication.tenant_id == current_user["user_id"]
    ).first()

    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied for this property."
        )

    new_application = RentalApplication(
        property_id=application.property_id,
        tenant_id=current_user["user_id"],
        application_status="pending"
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application


@router.get(
    "/",
    response_model=List[RentalApplicationResponse]
)
def get_owner_applications(
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    applications = (
        db.query(RentalApplication)
        .join(Property)
        .filter(Property.owner_id == current_user["user_id"])
        .all()
    )

    return applications


@router.put(
    "/{application_id}/approve",
    response_model=RentalApplicationResponse
)
def approve_application(
    application_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    
    application = (
        db.query(RentalApplication)
        .filter(RentalApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found."
        )

    
    property = (
        db.query(Property)
        .filter(Property.id == application.property_id)
        .first()
    )

    
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can approve only your own property applications."
        )

    
    if application.application_status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending applications can be approved."
        )

    
    application.application_status = "approved"

    db.commit()
    db.refresh(application)

    
    tenant = (
        db.query(User)
        .filter(User.id == application.tenant_id)
        .first()
    )

    
    subject = "Rental Application Approved"

    body = f"""
    <h2>Congratulations!</h2>

    <p>Hello {tenant.full_name},</p>

    <p>Your rental application has been <b>approved</b>.</p>

    <p>You can now proceed with the lease process.</p>

    <p>Thank you,<br>
    Real Estate SaaS Team</p>
    """

    asyncio.run(
        send_email(
            subject=subject,
            recipients=[tenant.email],
            body=body
        )
    )

    return application
print("Sending email...")


@router.put(
    "/{application_id}/reject",
    response_model=RentalApplicationResponse
)
def reject_application(
    application_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    
    application = (
        db.query(RentalApplication)
        .filter(RentalApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found."
        )


    property = (
        db.query(Property)
        .filter(Property.id == application.property_id)
        .first()
    )

    
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can reject only your own property applications."
        )

    
    if application.application_status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending applications can be rejected."
        )

    application.application_status = "rejected"

    db.commit()
    db.refresh(application)

    return application
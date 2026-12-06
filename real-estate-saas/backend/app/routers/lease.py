from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.lease import Lease
from app.models.property import Property
from app.models.rental_application import RentalApplication
from app.models.user import User

from app.schemas.lease import (
    LeaseCreate,
    LeaseRenew,
    LeaseStatusUpdate,
    LeaseResponse,
)
from typing import List

from app.core.security import (
    require_role,
    get_current_user
)

from app.services.email_service import send_email
import asyncio

router = APIRouter(
    prefix="/leases",
    tags=["Leases"]
)


@router.post(
    "/",
    response_model=LeaseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_lease(
    lease_data: LeaseCreate,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    application = (
        db.query(RentalApplication)
        .filter(
            RentalApplication.id == lease_data.application_id
        )
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rental application not found."
        )

    
    if application.application_status != "approved":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only approved applications can generate a lease."
        )

    
    property = (
        db.query(Property)
        .filter(Property.id == application.property_id)
        .first()
    )

    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can create leases only for your own properties."
        )

   
    active_lease = (
        db.query(Lease)
        .filter(
            Lease.property_id == property.id,
            Lease.status == "active"
        )
        .first()
    )

    if active_lease:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This property already has an active lease."
        )

    
    lease = Lease(
        property_id=property.id,
        tenant_id=application.tenant_id,
        start_date=lease_data.start_date,
        end_date=lease_data.end_date,
        monthly_rent=property.monthly_rent,
        lease_document_url=None,
        status="active"
    )

    db.add(lease)

    property.status = "occupied"

    db.commit()
    db.refresh(lease)

   
    tenant = (
        db.query(User)
        .filter(User.id == lease.tenant_id)
        .first()
    )

    subject = "Lease Created Successfully"

    body = f"""
    <h2>Lease Confirmation</h2>

    <p>Hello {tenant.full_name},</p>

    <p>Your lease has been created successfully.</p>

    <p>Lease ID: {lease.id}</p>

    <p>Thank you,<br>
    Real Estate SaaS Team</p>
    """

    try:
        asyncio.run(
            send_email(
                subject=subject,
                recipients=[tenant.email],
                body=body
            )
        )
    except Exception as e:
        print("Email Error:", e)

    return lease


@router.get(
    "/",
    response_model=List[LeaseResponse]
)
def get_owner_leases(
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    leases = (
        db.query(Lease)
        .join(Property)
        .filter(
            Property.owner_id == current_user["user_id"]
        )
        .all()
    )

    return leases


@router.get(
    "/my-leases",
    response_model=List[LeaseResponse]
)
def get_my_leases(
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    leases = (
        db.query(Lease)
        .filter(
            Lease.tenant_id == current_user["user_id"]
        )
        .all()
    )

    return leases


@router.get(
    "/{lease_id}",
    response_model=LeaseResponse
)
def get_lease_by_id(
    lease_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    lease = (
        db.query(Lease)
        .filter(Lease.id == lease_id)
        .first()
    )

    if not lease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lease not found."
        )

    if current_user["role"] == "owner":

        property = (
            db.query(Property)
            .filter(Property.id == lease.property_id)
            .first()
        )

        if property.owner_id != current_user["user_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied."
            )

   
    elif current_user["role"] == "tenant":

        if lease.tenant_id != current_user["user_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied."
            )

    
    elif current_user["role"] == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

    return lease


@router.put(
    "/{lease_id}/renew",
    response_model=LeaseResponse
)
def renew_lease(
    lease_id: int,
    lease_data: LeaseRenew,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    lease = (
        db.query(Lease)
        .filter(Lease.id == lease_id)
        .first()
    )

    if not lease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lease not found."
        )

    property = (
        db.query(Property)
        .filter(Property.id == lease.property_id)
        .first()
    )

    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can renew only your own property lease."
        )

    if lease.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active leases can be renewed."
        )

    if lease_data.end_date <= lease.end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New end date must be greater than current end date."
        )

    lease.end_date = lease_data.end_date

    db.commit()
    db.refresh(lease)

    return lease


@router.put(
    "/{lease_id}/terminate",
    response_model=LeaseResponse
)
def terminate_lease(
    lease_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    lease = (
        db.query(Lease)
        .filter(Lease.id == lease_id)
        .first()
    )

    if not lease:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lease not found."
        )

    property = (
        db.query(Property)
        .filter(Property.id == lease.property_id)
        .first()
    )

    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can terminate only your own property lease."
        )

    if lease.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active leases can be terminated."
        )

   
    lease.status = "terminated"

    property.status = "available"

    db.commit()
    db.refresh(lease)

    return lease
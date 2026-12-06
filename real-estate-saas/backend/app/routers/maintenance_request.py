from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.maintenance_request import MaintenanceRequest
from app.models.property import Property
from app.models.lease import Lease
from app.models.user import User

from app.core.security import (
    require_role,
    get_current_user,
)
from app.models.maintenance_staff import MaintenanceStaff

from app.schemas.maintenance_request import (
    MaintenanceRequestCreate,
    MaintenanceRequestResponse,
    MaintenanceAssign,
    MaintenanceStatusUpdate,
)

from app.services.email_service import send_email
import asyncio


router = APIRouter(
    prefix="/maintenance-requests",
    tags=["Maintenance Requests"]
)


@router.post(
    "/",
    response_model=MaintenanceRequestResponse,
    status_code=status.HTTP_201_CREATED
)
def create_request(
    request: MaintenanceRequestCreate,
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    property = (
        db.query(Property)
        .filter(Property.id == request.property_id)
        .first()
    )

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found."
        )

    lease = (
        db.query(Lease)
        .filter(
            Lease.property_id == request.property_id,
            Lease.tenant_id == current_user["user_id"],
            Lease.status == "active"
        )
        .first()
    )

    if not lease:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You don't have an active lease for this property."
        )

    
    allowed_priorities = [
        "low",
        "medium",
        "high",
        "urgent"
    ]

    if request.priority not in allowed_priorities:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid priority."
        )

    maintenance = MaintenanceRequest(
        property_id=request.property_id,
        tenant_id=current_user["user_id"],
        issue_title=request.issue_title,
        description=request.description,
        priority=request.priority,
        status="open"
    )

    db.add(maintenance)
    db.commit()
    db.refresh(maintenance)

    return maintenance


@router.get(
    "/my-requests",
    response_model=List[MaintenanceRequestResponse]
)
def get_my_requests(
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

    requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.tenant_id == current_user["user_id"]
        )
        .order_by(
            MaintenanceRequest.created_at.desc()
        )
        .all()
    )

    return requests


@router.get(
    "/",
    response_model=List[MaintenanceRequestResponse]
)
def get_all_requests(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    
    if current_user["role"] in ["admin", "manager"]:
        
        requests = (
            db.query(MaintenanceRequest)
            .order_by(MaintenanceRequest.created_at.desc())
            .all()
        )
        return requests

    
    if current_user["role"] == "owner":

        requests = (
            db.query(MaintenanceRequest)
            .join(Property)
            .filter(
                Property.owner_id == current_user["user_id"]
            )
            .order_by(MaintenanceRequest.created_at.desc())
            .all()
        )

        return requests

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied."
    )


@router.put(
    "/{request_id}/assign",
    response_model=MaintenanceRequestResponse
)
def assign_staff(
    request_id: int,
    assignment: MaintenanceAssign,
    current_user: dict = Depends(require_role("manager")),
    db: Session = Depends(get_db)
):

    # Check maintenance request
    maintenance_request = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.id == request_id)
        .first()
    )

    if not maintenance_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance request not found."
        )

    
    staff = (
        db.query(MaintenanceStaff)
        .filter(MaintenanceStaff.id == assignment.staff_id)
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance staff not found."
        )

    
    maintenance_request.assigned_staff_id = assignment.staff_id
    maintenance_request.status = "assigned"

    db.commit()
    db.refresh(maintenance_request)

    
    tenant = (
        db.query(User)
        .filter(User.id == maintenance_request.tenant_id)
        .first()
    )

   
    subject = "Maintenance Request Assigned"

    body = f"""
    <h2>Maintenance Update</h2>

    <p>Hello {tenant.full_name},</p>

    <p>Your maintenance request has been assigned to our maintenance staff.</p>

    <p><b>Request ID:</b> {maintenance_request.id}</p>

    <p>Status: Assigned</p>

    <p>Our staff will contact you shortly.</p>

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

    return maintenance_request


@router.put(
    "/{request_id}/status",
    response_model=MaintenanceRequestResponse
)
def update_request_status(
    request_id: int,
    status_update: MaintenanceStatusUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    
    if current_user["role"] not in ["manager", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )


    maintenance_request = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.id == request_id)
        .first()
    )

    if not maintenance_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance request not found."
        )

    
    allowed_status = [
        "open",
        "assigned",
        "in_progress",
        "completed",
        "closed"
    ]

    if status_update.status not in allowed_status:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status."
        )

    maintenance_request.status = status_update.status

    db.commit()
    db.refresh(maintenance_request)

    return maintenance_request


@router.put(
    "/{request_id}/close",
    response_model=MaintenanceRequestResponse
)
def close_request(
    request_id: int,
    current_user: dict = Depends(require_role("manager")),
    db: Session = Depends(get_db)
):

    
    maintenance_request = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.id == request_id)
        .first()
    )

    if not maintenance_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance request not found."
        )

    # Request must be completed before closing
    if maintenance_request.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only completed requests can be closed."
        )

    maintenance_request.status = "closed"

    db.commit()
    db.refresh(maintenance_request)

    return maintenance_request
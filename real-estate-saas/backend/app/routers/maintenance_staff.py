from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.maintenance_staff import MaintenanceStaff
from app.schemas.maintenance_staff import (
    MaintenanceStaffCreate,
    MaintenanceStaffUpdate,
    MaintenanceStaffResponse
)
from app.core.security import require_role
from app.core.security import (
    require_role,
    get_current_user
)
router = APIRouter(
    prefix="/maintenance-staff",
    tags=["Maintenance Staff"]
)
@router.post(
    "/",
    response_model=MaintenanceStaffResponse,
    status_code=status.HTTP_201_CREATED
)
def create_staff(
    staff: MaintenanceStaffCreate,
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    existing = db.query(MaintenanceStaff).filter(
        MaintenanceStaff.email == staff.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists."
        )

    new_staff = MaintenanceStaff(
        name=staff.name,
        email=staff.email,
        phone=staff.phone
    )

    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)

    return new_staff
@router.get(
    "/",
    response_model=List[MaintenanceStaffResponse]
)
def get_all_staff(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

    staff = (
        db.query(MaintenanceStaff)
        .order_by(MaintenanceStaff.id.desc())
        .all()
    )

    return staff
@router.get(
    "/{staff_id}",
    response_model=MaintenanceStaffResponse
)
def get_staff_by_id(
    staff_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Only Admin and Property Manager can access
    if current_user["role"] not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

    staff = (
        db.query(MaintenanceStaff)
        .filter(MaintenanceStaff.id == staff_id)
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance staff not found."
        )

    return staff
@router.put(
    "/{staff_id}",
    response_model=MaintenanceStaffResponse
)
def update_staff(
    staff_id: int,
    staff_data: MaintenanceStaffUpdate,
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    staff = (
        db.query(MaintenanceStaff)
        .filter(MaintenanceStaff.id == staff_id)
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance staff not found."
        )

    
    if (
        staff_data.email
        and staff_data.email != staff.email
    ):
        existing = (
            db.query(MaintenanceStaff)
            .filter(
                MaintenanceStaff.email == staff_data.email
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists."
            )

    if staff_data.name is not None:
        staff.name = staff_data.name

    if staff_data.email is not None:
        staff.email = staff_data.email

    if staff_data.phone is not None:
        staff.phone = staff_data.phone

    db.commit()
    db.refresh(staff)

    return staff
@router.delete(
    "/{staff_id}",
    status_code=status.HTTP_200_OK
)
def delete_staff(
    staff_id: int,
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    
    staff = (
        db.query(MaintenanceStaff)
        .filter(MaintenanceStaff.id == staff_id)
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance staff not found."
        )

    db.delete(staff)
    db.commit()

    return {
        "message": "Maintenance staff deleted successfully."
    }
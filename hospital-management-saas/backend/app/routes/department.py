from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.department import Department
from app.models.hospital import Hospital
from app.models.user import User

from app.schemas.department import (
    DepartmentCreate,
    DepartmentUpdate,
    DepartmentResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/departments",
    tags=["Departments"]
)


@router.post("/", response_model=DepartmentResponse)
def create_department(
    department: DepartmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can create departments"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == department.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if department.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create department for another hospital"
        )

    if not department.department_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Department name is required"
        )

    existing_department = db.query(Department).filter(
        Department.hospital_id == current_user.hospital_id,
        func.lower(
            Department.department_name
        ) == department.department_name.lower()
    ).first()

    if existing_department:
        raise HTTPException(
            status_code=400,
            detail="Department already exists"
        )

    new_department = Department(
        hospital_id=department.hospital_id,
        department_name=department.department_name
    )

    db.add(new_department)
    db.commit()
    db.refresh(new_department)

    return new_department


@router.get("/", response_model=list[DepartmentResponse])
def get_departments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view departments"
        )

    return db.query(Department).filter(
        Department.hospital_id == current_user.hospital_id
    ).all()


@router.get("/{department_id}", response_model=DepartmentResponse)
def get_department(
    department_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view department"
        )

    department = db.query(Department).filter(
        Department.id == department_id,
        Department.hospital_id == current_user.hospital_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    return department
@router.put("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: int,
    department: DepartmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can update departments"
        )

    db_department = db.query(Department).filter(
        Department.id == department_id,
        Department.hospital_id == current_user.hospital_id
    ).first()

    if not db_department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    if not department.department_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Department name is required"
        )

    existing_department = db.query(Department).filter(
        Department.hospital_id == current_user.hospital_id,
        func.lower(
            Department.department_name
        ) == department.department_name.lower(),
        Department.id != department_id
    ).first()

    if existing_department:
        raise HTTPException(
            status_code=400,
            detail="Department already exists"
        )

    db_department.department_name = (
        department.department_name
    )

    db.commit()
    db.refresh(db_department)

    return db_department


@router.delete("/{department_id}")
def delete_department(
    department_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can delete departments"
        )

    department = db.query(Department).filter(
        Department.id == department_id,
        Department.hospital_id == current_user.hospital_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    db.delete(department)
    db.commit()

    return {
        "message": "Department deleted successfully"
    }
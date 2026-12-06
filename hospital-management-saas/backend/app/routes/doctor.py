from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.doctor import Doctor
from app.models.hospital import Hospital
from app.models.department import Department
from app.models.user import User

from app.schemas.doctor import (
    DoctorCreate,
    DoctorUpdate,
    DoctorResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)




@router.post("/", response_model=DoctorResponse)
def create_doctor(
    doctor: DoctorCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can create doctors"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == doctor.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if doctor.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create doctor for another hospital"
        )

    department = db.query(Department).filter(
        Department.id == doctor.department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    if department.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Department does not belong to your hospital"
        )

    if not doctor.full_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Doctor name is required"
        )

    if not doctor.specialization.strip():
        raise HTTPException(
            status_code=400,
            detail="Specialization is required"
        )

    existing_email = db.query(Doctor).filter(
        Doctor.email == doctor.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Doctor email already exists"
        )

    existing_phone = db.query(Doctor).filter(
        Doctor.phone == doctor.phone
    ).first()

    if existing_phone:
        raise HTTPException(
            status_code=400,
            detail="Doctor phone already exists"
        )

    new_doctor = Doctor(
        hospital_id=doctor.hospital_id,
        department_id=doctor.department_id,
        full_name=doctor.full_name,
        specialization=doctor.specialization,
        phone=doctor.phone,
        email=doctor.email
    )

    db.add(new_doctor)
    db.commit()
    db.refresh(new_doctor)

    return new_doctor




@router.get("/", response_model=list[DoctorResponse])
def get_doctors(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor",
        "Patient",
        "Pharmacist",
        "Lab Technician",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view doctors"
        )

    return db.query(Doctor).filter(
        Doctor.hospital_id == current_user.hospital_id
    ).all()



@router.get("/{doctor_id}", response_model=DoctorResponse)
def get_doctor(
    doctor_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor",
        "Patient",
        "Pharmacist",
        "Lab Technician",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view doctor"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == doctor_id,
        Doctor.hospital_id == current_user.hospital_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    return doctor




@router.put(
    "/{doctor_id}",
    response_model=DoctorResponse
)
def update_doctor(
    doctor_id: int,
    doctor: DoctorUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can update doctors"
        )

    db_doctor = db.query(Doctor).filter(
        Doctor.id == doctor_id,
        Doctor.hospital_id == current_user.hospital_id
    ).first()

    if not db_doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    if not doctor.full_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Doctor name is required"
        )

    if not doctor.specialization.strip():
        raise HTTPException(
            status_code=400,
            detail="Specialization is required"
        )

    existing_email = db.query(Doctor).filter(
        Doctor.email == doctor.email,
        Doctor.id != doctor_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Doctor email already exists"
        )

    existing_phone = db.query(Doctor).filter(
        Doctor.phone == doctor.phone,
        Doctor.id != doctor_id
    ).first()

    if existing_phone:
        raise HTTPException(
            status_code=400,
            detail="Doctor phone already exists"
        )

    db_doctor.full_name = doctor.full_name
    db_doctor.specialization = doctor.specialization
    db_doctor.phone = doctor.phone
    db_doctor.email = doctor.email

    db.commit()
    db.refresh(db_doctor)

    return db_doctor




@router.delete("/{doctor_id}")
def delete_doctor(
    doctor_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Hospital Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin can delete doctors"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == doctor_id,
        Doctor.hospital_id == current_user.hospital_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    db.delete(doctor)
    db.commit()

    return {
        "message": "Doctor deleted successfully"
    }
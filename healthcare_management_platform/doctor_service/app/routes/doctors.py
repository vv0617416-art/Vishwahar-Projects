from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.database import get_db

from app.core.dependencies import require_role

from app.models.doctor import DoctorProfile

from app.schemas.doctor import (
    DoctorCreate,
    DoctorUpdate,
    DoctorStatusUpdate,
    DoctorResponse
)


router = APIRouter(
    prefix="/doctors",
    tags=["Doctor Management"]
)


@router.post("/", response_model=DoctorResponse, status_code=201)
def create_doctor(
    doctor_data: DoctorCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    existing = db.query(DoctorProfile).filter(
        DoctorProfile.user_id == doctor_data.user_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Doctor profile already exists for this user"
        )

    doctor = DoctorProfile(
        user_id=doctor_data.user_id,
        full_name=doctor_data.full_name,
        specialization=doctor_data.specialization,
        qualification=doctor_data.qualification,
        experience_years=doctor_data.experience_years,
        consultation_fee=doctor_data.consultation_fee,
        about=doctor_data.about
    )

    db.add(doctor)

    try:
        db.commit()
        db.refresh(doctor)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Doctor profile already exists"
        )

    return doctor


@router.get("/", response_model=list[DoctorResponse])
def get_all_doctors(
    specialization: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin", "Doctor", "Patient")
    )
):

    query = db.query(DoctorProfile).filter(
        DoctorProfile.is_active == True
    )

    if specialization:
        query = query.filter(
            DoctorProfile.specialization.ilike(
                f"%{specialization}%"
            )
        )

    return query.offset(skip).limit(limit).all()


@router.get("/search", response_model=list[DoctorResponse])
def search_doctors(
    specialization: str = Query(min_length=2),
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin", "Doctor", "Patient")
    )
):

    doctors = db.query(DoctorProfile).filter(
        DoctorProfile.specialization.ilike(
            f"%{specialization}%"
        ),
        DoctorProfile.is_active == True
    ).all()

    return doctors


@router.get("/{doctor_id}", response_model=DoctorResponse)
def get_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin", "Doctor", "Patient")
    )
):

    doctor = db.query(DoctorProfile).filter(
        DoctorProfile.id == doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    return doctor


@router.put("/{doctor_id}", response_model=DoctorResponse)
def update_doctor(
    doctor_id: int,
    doctor_data: DoctorUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    doctor = db.query(DoctorProfile).filter(
        DoctorProfile.id == doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    update_data = doctor_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(doctor, field, value)

    db.commit()
    db.refresh(doctor)

    return doctor


@router.patch("/{doctor_id}/status", response_model=DoctorResponse)
def update_doctor_status(
    doctor_id: int,
    status_data: DoctorStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    doctor = db.query(DoctorProfile).filter(
        DoctorProfile.id == doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    doctor.is_active = status_data.is_active

    db.commit()
    db.refresh(doctor)

    return doctor
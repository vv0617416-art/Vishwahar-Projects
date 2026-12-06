from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.user import User
from app.models.doctor_profile import DoctorProfile

from app.schemas.doctor import (
    DoctorCreate,
    DoctorResponse
)

from app.core.dependencies import require_admin

router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)
@router.post(
    "/create",
    response_model=DoctorResponse
)
def create_doctor(
    doctor: DoctorCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    user = db.query(User).filter(
        User.id == doctor.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.role != "doctor":
        raise HTTPException(
            status_code=400,
            detail="User role must be doctor"
        )

    profile = DoctorProfile(
        user_id=doctor.user_id,
        specialization=doctor.specialization,
        experience_years=doctor.experience_years,
        consultation_fee=doctor.consultation_fee
    )

    db.add(profile)

    db.commit()

    db.refresh(profile)

    return profile
@router.get(
    "/all",
    response_model=list[DoctorResponse]
)
def get_doctors(
    db: Session = Depends(get_db)
):
    return db.query(
        DoctorProfile
    ).all()
@router.delete("/{doctor_id}")
def delete_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    doctor = db.query(
        DoctorProfile
    ).filter(
        DoctorProfile.id == doctor_id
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
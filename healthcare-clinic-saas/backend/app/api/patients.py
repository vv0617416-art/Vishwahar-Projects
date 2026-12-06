from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.user import User
from app.models.patient_profile import PatientProfile

from app.schemas.patient import (
    PatientCreate,
    PatientResponse
)

from app.core.dependencies import require_admin

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)


@router.post(
    "/create",
    response_model=PatientResponse
)
def create_patient(
    patient: PatientCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    user = db.query(User).filter(
        User.id == patient.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.role != "patient":
        raise HTTPException(
            status_code=400,
            detail="User role must be patient"
        )

    profile = PatientProfile(
        user_id=patient.user_id,
        date_of_birth=patient.date_of_birth,
        phone=patient.phone,
        address=patient.address
    )

    db.add(profile)

    db.commit()

    db.refresh(profile)

    return profile


@router.get(
    "/all",
    response_model=list[PatientResponse]
)
def get_patients(
    db: Session = Depends(get_db)
):
    return db.query(
        PatientProfile
    ).all()


@router.put(
    "/{patient_id}",
    response_model=PatientResponse
)
def update_patient(
    patient_id: int,
    patient: PatientCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    profile = db.query(
        PatientProfile
    ).filter(
        PatientProfile.id == patient_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    user = db.query(User).filter(
        User.id == patient.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.role != "patient":
        raise HTTPException(
            status_code=400,
            detail="User role must be patient"
        )

    profile.user_id = patient.user_id
    profile.date_of_birth = patient.date_of_birth
    profile.phone = patient.phone
    profile.address = patient.address

    db.commit()

    db.refresh(profile)

    return profile


@router.delete(
    "/{patient_id}"
)
def delete_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):

    profile = db.query(
        PatientProfile
    ).filter(
        PatientProfile.id == patient_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    db.delete(profile)

    db.commit()

    return {
        "message": "Patient deleted successfully"
    }
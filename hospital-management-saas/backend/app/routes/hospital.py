from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.hospital import Hospital
from app.models.user import User

from app.schemas.hospital import (
    HospitalCreate,
    HospitalResponse,
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/hospitals",
    tags=["Hospitals"]
)


@router.post(
    "/",
    response_model=HospitalResponse
)
def create_hospital(
    hospital: HospitalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Super Admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can create hospitals"
        )

    new_hospital = Hospital(
        hospital_name=hospital.hospital_name,
        address=hospital.address,
        subscription_plan=hospital.subscription_plan
    )

    db.add(new_hospital)
    db.commit()
    db.refresh(new_hospital)

    return new_hospital


@router.get(
    "/",
    response_model=list[HospitalResponse]
)
def get_hospitals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    hospitals = db.query(Hospital).all()

    return hospitals
from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session
from app.core.dependencies import get_db
from app.db.database import SessionLocal
from app.models.user import User
from app.models.lawyer import LawyerProfile

from app.schemas.lawyer import LawyerProfileCreate

from app.core.auth import get_current_user

router = APIRouter(
    prefix="/lawyers",
    tags=["Lawyers"]
)
@router.post("/profile")
def create_profile(
    payload: LawyerProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "lawyer":
        raise HTTPException(
            status_code=403,
            detail="Only lawyers can create profiles"
        )

    existing_profile = db.query(
        LawyerProfile
    ).filter(
        LawyerProfile.user_id == current_user.id
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Profile already exists"
        )

    profile = LawyerProfile(
        user_id=current_user.id,
        specialization=payload.specialization,
        experience=payload.experience,
        consultation_fee=payload.consultation_fee
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return {
        "message": "Lawyer profile created",
        "profile_id": profile.id
    }
@router.get("/")
def get_lawyers(
    db: Session = Depends(get_db)
):

    lawyers = db.query(
        LawyerProfile
    ).all()

    return lawyers
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.models.profile import CandidateProfile
from app.schemas.profile import ProfileUpdate, ProfileResponse

router = APIRouter(prefix="/profiles", tags=["Candidate Profiles"])


@router.get("/me", response_model=ProfileResponse)
def get_my_profile(
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.candidate_id == user["id"])
        .first()
    )

    if not profile:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Profile not found")

    return profile


@router.put("/me", response_model=ProfileResponse)
def update_my_profile(
    data: ProfileUpdate,
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.candidate_id == user["id"])
        .first()
    )

    if not profile:
        profile = CandidateProfile(candidate_id=user["id"])
        db.add(profile)

    profile.skills = data.skills
    profile.experience_years = data.experience_years
    profile.resume_reference = data.resume_reference

    db.commit()
    db.refresh(profile)

    return profile
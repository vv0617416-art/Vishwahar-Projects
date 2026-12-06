from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.candidate_profile import CandidateProfile
from app.schemas.candidate_profile import (
    CandidateProfileCreate,
    CandidateProfileUpdate,
    CandidateProfileResponse,
)

router = APIRouter(
    prefix="/candidate-profiles",
    tags=["Candidate Profiles"],
)


@router.post(
    "/",
    response_model=CandidateProfileResponse,
)
def create_candidate_profile(
    profile: CandidateProfileCreate,
    db: Session = Depends(get_db),
):
    existing_profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == profile.user_id)
        .first()
    )

    if existing_profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Candidate profile already exists",
        )

    new_profile = CandidateProfile(
        user_id=profile.user_id,
        phone=profile.phone,
        experience=profile.experience,
        skills=profile.skills,
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile


@router.get(
    "/",
    response_model=list[CandidateProfileResponse],
)
def get_all_candidate_profiles(
    db: Session = Depends(get_db),
):
    return db.query(CandidateProfile).all()


@router.get(
    "/{profile_id}",
    response_model=CandidateProfileResponse,
)
def get_candidate_profile(
    profile_id: int,
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.id == profile_id)
        .first()
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate profile not found",
        )

    return profile


@router.put(
    "/{profile_id}",
    response_model=CandidateProfileResponse,
)
def update_candidate_profile(
    profile_id: int,
    profile_data: CandidateProfileUpdate,
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.id == profile_id)
        .first()
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate profile not found",
        )

    update_data = profile_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)

    return profile


@router.delete("/{profile_id}")
def delete_candidate_profile(
    profile_id: int,
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.id == profile_id)
        .first()
    )

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate profile not found",
        )

    db.delete(profile)
    db.commit()

    return {
        "message": "Candidate profile deleted successfully"
    }
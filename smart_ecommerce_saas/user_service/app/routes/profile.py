from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.profile import Profile

from app.schemas.profile import (
    ProfileCreate,
    ProfileUpdate,
    ProfileResponse
)


router = APIRouter(
    prefix="/profiles",
    tags=["Profile Management"]
)


@router.post("/", response_model=ProfileResponse)
def create_profile(
    profile_data: ProfileCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] not in ["Customer", "Seller"]:
        raise HTTPException(
            status_code=403,
            detail="Only Customer and Seller can create profiles"
        )

    if profile_data.profile_type != current_user["role"]:
        raise HTTPException(
            status_code=403,
            detail="Profile type must match your account role"
        )

    existing_profile = db.query(Profile).filter(
        Profile.user_id == current_user["id"]
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Profile already exists"
        )

    new_profile = Profile(
        user_id=current_user["id"],
        full_name=profile_data.full_name,
        phone=profile_data.phone,
        profile_type=profile_data.profile_type
    )

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile


@router.get("/me", response_model=ProfileResponse)
def get_my_profile(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = db.query(Profile).filter(
        Profile.user_id == current_user["id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile


@router.put("/me", response_model=ProfileResponse)
def update_my_profile(
    profile_data: ProfileUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = db.query(Profile).filter(
        Profile.user_id == current_user["id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    update_data = profile_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)

    return profile


@router.get("/all", response_model=list[ProfileResponse])
def get_all_profiles(
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):

    return db.query(Profile).all()


@router.get("/{profile_id}", response_model=ProfileResponse)
def get_profile_by_id(
    profile_id: int,
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):

    profile = db.query(Profile).filter(
        Profile.id == profile_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.guide import (
    TourGuideCreate,
    TourGuideUpdate,
    TourGuideResponse
)

from app.services.guide_profile_service import (
    create_guide,
    get_all_guides,
    get_guide,
    update_guide,
    delete_guide
)

from app.core.dependencies import get_current_admin
from app.models.user import User

router = APIRouter()
@router.post(
    "/create",
    response_model=TourGuideResponse,
    status_code=status.HTTP_201_CREATED
)
def create_tour_guide(
    guide: TourGuideCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    result = create_guide(guide, db)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if result == "invalid_role":
        raise HTTPException(
            status_code=400,
            detail="User is not a Tour Guide"
        )

    if result == "already_exists":
        raise HTTPException(
            status_code=400,
            detail="Guide profile already exists"
        )

    return result
@router.get(
    "/",
    response_model=list[TourGuideResponse]
)
def get_guides(
    db: Session = Depends(get_db)
):
    return get_all_guides(db)
@router.get(
    "/{guide_id}",
    response_model=TourGuideResponse
)
def get_single_guide(
    guide_id: int,
    db: Session = Depends(get_db)
):
    guide = get_guide(guide_id, db)

    if guide is None:
        raise HTTPException(
            status_code=404,
            detail="Guide not found"
        )

    return guide
@router.put(
    "/{guide_id}",
    response_model=TourGuideResponse
)
def update_single_guide(
    guide_id: int,
    guide: TourGuideUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    updated = update_guide(
        guide_id,
        guide,
        db
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Guide not found"
        )

    return updated
@router.delete("/{guide_id}")
def delete_single_guide(
    guide_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    deleted = delete_guide(
        guide_id,
        db
    )

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Guide not found"
        )

    return {
        "message": "Guide deleted successfully"
    }
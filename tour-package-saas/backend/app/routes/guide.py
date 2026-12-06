from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.assignment import (
    GuideAssignmentCreate,
    GuideAssignmentResponse,
    GuideAssignmentUpdate
)

from app.schemas.traveler import TravelerResponse
from app.schemas.guide import TourGuideResponse

from app.services.guide_service import (
    assign_guide,
    get_assigned_trips,
    get_trip_travelers,
    update_trip_status,
    get_all_guides
)

from app.core.dependencies import (
    get_current_admin,
    get_current_tour_guide
)

from app.models.user import User
from app.models.guide import TourGuide

router = APIRouter()


@router.post(
    "/assign",
    response_model=GuideAssignmentResponse,
    status_code=status.HTTP_201_CREATED
)
def assign_tour_guide(
    assignment: GuideAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    new_assignment = assign_guide(
        package_id=assignment.package_id,
        guide_id=assignment.guide_id,
        db=db
    )

    if new_assignment is None:
        raise HTTPException(
            status_code=404,
            detail="Tour Guide not found"
        )

    return new_assignment


@router.get(
    "",
    response_model=list[TourGuideResponse]
)
def list_guides(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    return get_all_guides(db)


@router.get(
    "/my-trips",
    response_model=list[GuideAssignmentResponse]
)
def my_trips(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_tour_guide)
):
    guide = (
        db.query(TourGuide)
        .filter(
            TourGuide.user_id == current_user.id
        )
        .first()
    )

    if guide is None:
        raise HTTPException(
            status_code=404,
            detail="Guide profile not found"
        )

    return get_assigned_trips(
        guide.id,
        db
    )


@router.get(
    "/travelers/{package_id}",
    response_model=list[TravelerResponse]
)
def trip_travelers(
    package_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_tour_guide)
):
    return get_trip_travelers(
        package_id,
        db
    )


@router.put(
    "/status/{assignment_id}",
    response_model=GuideAssignmentResponse
)
def update_status(
    assignment_id: int,
    assignment: GuideAssignmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_tour_guide)
):
    updated = update_trip_status(
        assignment_id,
        assignment.assignment_status,
        db
    )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    return updated
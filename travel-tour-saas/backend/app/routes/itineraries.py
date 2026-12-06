from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.tour_day import TourDay
from app.models.itinerary_activity import ItineraryActivity
from app.models.tour_package import TourPackage
from app.models.user import User
from app.schemas.itinerary import (
    TourDayCreate,
    TourDayResponse,
    ItineraryActivityCreate,
    ItineraryActivityResponse
)
from app.core.deps import require_role


router = APIRouter(
    prefix="/itineraries",
    tags=["Itineraries"]
)


@router.post(
    "/days",
    response_model=TourDayResponse,
    status_code=status.HTTP_201_CREATED
)
def create_tour_day(
    day_data: TourDayCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    tour = db.query(TourPackage).filter(
        TourPackage.id == day_data.tour_package_id,
        TourPackage.organization_id == current_user.organization_id
    ).first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    tour_day = TourDay(
        tour_package_id=day_data.tour_package_id,
        day_number=day_data.day_number,
        title=day_data.title,
        description=day_data.description
    )

    db.add(tour_day)
    db.commit()
    db.refresh(tour_day)

    return tour_day


@router.get(
    "/days/{tour_package_id}",
    response_model=list[TourDayResponse]
)
def get_tour_days(
    tour_package_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    tour = db.query(TourPackage).filter(
        TourPackage.id == tour_package_id,
        TourPackage.organization_id == current_user.organization_id
    ).first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    return db.query(TourDay).filter(
        TourDay.tour_package_id == tour_package_id
    ).order_by(
        TourDay.day_number
    ).all()


@router.post(
    "/activities",
    response_model=ItineraryActivityResponse,
    status_code=status.HTTP_201_CREATED
)
def create_activity(
    activity_data: ItineraryActivityCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    tour_day = db.query(TourDay).join(
        TourPackage,
        TourDay.tour_package_id == TourPackage.id
    ).filter(
        TourDay.id == activity_data.tour_day_id,
        TourPackage.organization_id == current_user.organization_id
    ).first()

    if not tour_day:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour day not found"
        )

    activity = ItineraryActivity(
        tour_day_id=activity_data.tour_day_id,
        activity_name=activity_data.activity_name,
        location=activity_data.location,
        start_time=activity_data.start_time,
        end_time=activity_data.end_time,
        description=activity_data.description
    )

    db.add(activity)
    db.commit()
    db.refresh(activity)

    return activity


@router.get(
    "/activities/{tour_day_id}",
    response_model=list[ItineraryActivityResponse]
)
def get_activities(
    tour_day_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    tour_day = db.query(TourDay).join(
        TourPackage,
        TourDay.tour_package_id == TourPackage.id
    ).filter(
        TourDay.id == tour_day_id,
        TourPackage.organization_id == current_user.organization_id
    ).first()

    if not tour_day:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour day not found"
        )

    return db.query(ItineraryActivity).filter(
        ItineraryActivity.tour_day_id == tour_day_id
    ).all()
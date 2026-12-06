from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.tour_package import TourPackage
from app.models.destination import Destination
from app.models.user import User
from app.schemas.tour_package import (
    TourPackageCreate,
    TourPackageResponse
)
from app.core.deps import require_role


router = APIRouter(
    prefix="/tours",
    tags=["Tours"]
)


@router.post(
    "/",
    response_model=TourPackageResponse,
    status_code=status.HTTP_201_CREATED
)
def create_tour(
    tour_data: TourPackageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    # Check destination
    destination = db.query(Destination).filter(
        Destination.id == tour_data.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Destination not found"
        )

    # Create tour under current agency
    tour = TourPackage(
        organization_id=current_user.organization_id,
        title=tour_data.title,
        description=tour_data.description,
        destination_id=tour_data.destination_id,
        price=tour_data.price,
        duration_days=tour_data.duration_days,
        max_capacity=tour_data.max_capacity,
        available_slots=tour_data.max_capacity,
        status=tour_data.status
    )

    db.add(tour)
    db.commit()
    db.refresh(tour)

    return tour


@router.get(
    "/",
    response_model=list[TourPackageResponse]
)
def get_tours(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "super_admin",
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    # Super Admin can view all tours
    if current_user.role == "super_admin":
        return db.query(TourPackage).all()

    # Other users can only view their organization's tours
    return db.query(TourPackage).filter(
        TourPackage.organization_id == current_user.organization_id
    ).all()


@router.get(
    "/{tour_id}",
    response_model=TourPackageResponse
)
def get_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "super_admin",
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    query = db.query(TourPackage).filter(
        TourPackage.id == tour_id
    )

    if current_user.role != "super_admin":
        query = query.filter(
            TourPackage.organization_id ==
            current_user.organization_id
        )

    tour = query.first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    return tour


@router.put(
    "/{tour_id}",
    response_model=TourPackageResponse
)
def update_tour(
    tour_id: int,
    tour_data: TourPackageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    tour = db.query(TourPackage).filter(
        TourPackage.id == tour_id,
        TourPackage.organization_id ==
        current_user.organization_id
    ).first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    destination = db.query(Destination).filter(
        Destination.id == tour_data.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Destination not found"
        )

    tour.title = tour_data.title
    tour.description = tour_data.description
    tour.destination_id = tour_data.destination_id
    tour.price = tour_data.price
    tour.duration_days = tour_data.duration_days
    tour.max_capacity = tour_data.max_capacity
    tour.status = tour_data.status

    db.commit()
    db.refresh(tour)

    return tour


@router.delete(
    "/{tour_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    tour = db.query(TourPackage).filter(
        TourPackage.id == tour_id,
        TourPackage.organization_id ==
        current_user.organization_id
    ).first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    db.delete(tour)
    db.commit()

    return None
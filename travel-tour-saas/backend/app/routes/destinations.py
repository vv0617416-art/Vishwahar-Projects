from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.destination import Destination
from app.schemas.destination import (
    DestinationCreate,
    DestinationResponse
)
from app.models.user import User
from app.core.deps import require_role
from app.services.map_service import get_place_details


router = APIRouter(
    prefix="/destinations",
    tags=["Destinations"]
)


@router.post(
    "/",
    response_model=DestinationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_destination(
    destination_data: DestinationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("super_admin", "agency_admin")
    )
):
    # Google Maps location validation
    map_data = get_place_details(
        latitude=destination_data.latitude,
        longitude=destination_data.longitude
    )

    if not map_data.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Google Maps location validation failed: {map_data.get('message')}"
        )

    destination = Destination(
        name=destination_data.name,
        country=destination_data.country,
        latitude=destination_data.latitude,
        longitude=destination_data.longitude,
        description=destination_data.description
    )

    db.add(destination)
    db.commit()
    db.refresh(destination)

    return destination


@router.get(
    "/",
    response_model=list[DestinationResponse]
)
def get_destinations(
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
    return db.query(Destination).all()


@router.get(
    "/{destination_id}",
    response_model=DestinationResponse
)
def get_destination(
    destination_id: int,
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
    destination = db.query(Destination).filter(
        Destination.id == destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Destination not found"
        )

    return destination
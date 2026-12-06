from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.traveler import (
    TravelerCreate,
    TravelerResponse,
    TravelerDocumentUpdate,
)
from app.services.traveler_service import (
    add_traveler,
    get_booking_travelers,
    update_traveler_document,
)
from app.core.dependencies import get_current_customer
from app.models.user import User

router = APIRouter()


@router.post(
    "/{booking_id}",
    response_model=TravelerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_traveler(
    booking_id: int,
    traveler: TravelerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    new_traveler = add_traveler(
        booking_id=booking_id,
        traveler=traveler,
        customer_id=current_user.id,
        db=db
    )

    if new_traveler is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return new_traveler


@router.get(
    "/{booking_id}",
    response_model=list[TravelerResponse]
)
def get_travelers(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    travelers = get_booking_travelers(
        booking_id=booking_id,
        customer_id=current_user.id,
        db=db
    )

    if travelers is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return travelers


@router.put(
    "/{traveler_id}/document",
    response_model=TravelerResponse
)
def update_document(
    traveler_id: int,
    data: TravelerDocumentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    traveler = update_traveler_document(
        traveler_id=traveler_id,
        document_url=data.document_url,
        customer_id=current_user.id,
        db=db
    )

    if traveler is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Traveler not found"
        )

    return traveler
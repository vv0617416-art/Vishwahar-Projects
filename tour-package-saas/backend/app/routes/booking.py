from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.booking import (
    BookingCreate,
    BookingUpdate,
    BookingResponse
)
from app.services.booking_service import (
    create_booking,
    get_my_bookings,
    get_booking_by_id,
    update_booking_status,
    cancel_booking
)
from app.core.dependencies import (
    get_current_customer,
    get_current_admin
)
from app.models.user import User

router = APIRouter()
@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
def book_package(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    new_booking = create_booking(
        booking=booking,
        customer_id=current_user.id,
        db=db
    )

    if new_booking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Package not found"
        )

    if new_booking == "FULL":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No available slots"
        )

    return new_booking
@router.get(
    "/my-bookings",
    response_model=list[BookingResponse]
)
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    return get_my_bookings(
        current_user.id,
        db
    )
@router.get(
    "/{booking_id}",
    response_model=BookingResponse
)
def booking_details(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    booking = get_booking_by_id(
        booking_id,
        current_user.id,
        db
    )

    if booking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return booking
@router.put(
    "/{booking_id}/status",
    response_model=BookingResponse
)
def update_status(
    booking_id: int,
    booking: BookingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    updated = update_booking_status(
        booking_id,
        booking,
        db
    )

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return updated
@router.delete("/{booking_id}")
def cancel(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    cancelled = cancel_booking(
        booking_id,
        current_user.id,
        db
    )

    if cancelled is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return {
        "message": "Booking cancelled successfully"
    }
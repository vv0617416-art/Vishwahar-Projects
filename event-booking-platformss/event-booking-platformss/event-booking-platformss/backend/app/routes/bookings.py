from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User

from app.schemas.booking import (
    BookingCreate,
    BookingResponse
)

from app.utils.dependencies import (
    get_current_user
)

router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


# CREATE BOOKING
@router.post("/")
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    # VALIDATE QUANTITY
    if booking.quantity <= 0:

        raise HTTPException(
            status_code=400,
            detail="Invalid quantity"
        )

    # CHECK AVAILABLE TICKETS
    if event.available_tickets < booking.quantity:

        raise HTTPException(
            status_code=400,
            detail="Not enough tickets available"
        )

    # CALCULATE TOTAL PRICE
    total_price = (
        booking.quantity *
        event.ticket_price
    )

    # REDUCE AVAILABLE TICKETS
    event.available_tickets -= booking.quantity

    # CREATE BOOKING
    new_booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        quantity=booking.quantity,
        total_price=total_price,
        status="confirmed",
    
        
    )

    db.add(new_booking)

    db.commit()

    db.refresh(new_booking)

    return {
        "message": "Booking successful",
        "booking_id": new_booking.id,
        "booking": new_booking
    }


# GET MY BOOKINGS
@router.get(
    "/my-bookings",
    response_model=list[BookingResponse]
)
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    bookings = db.query(Booking).filter(
        Booking.user_id == current_user.id
    ).all()

    return bookings


# GET SINGLE BOOKING
@router.get(
    "/{booking_id}",
    response_model=BookingResponse
)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:

        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    return booking


# CANCEL BOOKING
@router.post("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.user_id == current_user.id
    ).first()

    if not booking:

        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # ALREADY CANCELLED
    if booking.status == "cancelled":

        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled"
        )

    # GET EVENT
    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    # RESTORE TICKETS
    if event:

        event.available_tickets += booking.quantity

    # UPDATE STATUS
    booking.status = "cancelled"

    db.commit()

    return {
        "message": "Booking cancelled successfully"
    }
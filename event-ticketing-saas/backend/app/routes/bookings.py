from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.booking import Booking
from app.models.event import Event
from app.models.ticket_type import TicketType
from app.models.user import User

from app.schemas.booking import (
    BookingCreate,
    BookingResponse,
)

from app.core.deps import get_customer


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"],
)



#create booking

@router.post(
    "/",
    response_model=BookingResponse
)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    
    #check event

    event = (
        db.query(Event)
        .filter(
            Event.id == booking.event_id
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

   
    # check ticket type

    ticket_type = (
        db.query(TicketType)
        .filter(
            TicketType.id == booking.ticket_type_id,
            TicketType.event_id == booking.event_id,
        )
        .first()
    )

    if not ticket_type:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found for this event",
        )


    # check ticket availability

    if ticket_type.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Tickets are sold out",
        )

    # use price from database

    total_amount = ticket_type.price

    
    #create booking

    new_booking = Booking(
        customer_id=current_user.id,
        event_id=booking.event_id,
        ticket_type_id=booking.ticket_type_id,
        total_amount=total_amount,
        payment_status="pending",
        booking_status="booked",
    )

    db.add(new_booking)

    # Reduce available ticket quantity
    ticket_type.quantity -= 1

    db.commit()
    db.refresh(new_booking)

    return new_booking




@router.get(
    "/",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    bookings = (
        db.query(Booking)
        .filter(
            Booking.customer_id == current_user.id
        )
        .all()
    )

    return bookings




@router.get(
    "/{booking_id}",
    response_model=BookingResponse
)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id,
            Booking.customer_id == current_user.id,
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    return booking




@router.patch(
    "/{booking_id}/cancel",
    response_model=BookingResponse
)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer),
):

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id,
            Booking.customer_id == current_user.id,
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    # Already cancelled
    if booking.booking_status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking already cancelled",
        )

    # Check event date
    event = (
        db.query(Event)
        .filter(
            Event.id == booking.event_id
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cancellation deadline has passed",
        )

    # -----------------------------------------
    # Restore ticket quantity
    # -----------------------------------------

    ticket_type = (
        db.query(TicketType)
        .filter(
            TicketType.id == booking.ticket_type_id
        )
        .first()
    )

    if ticket_type:
        ticket_type.quantity += 1

    

    booking.booking_status = "cancelled"

    db.commit()
    db.refresh(booking)

    return booking
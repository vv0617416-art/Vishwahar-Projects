from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.consultation_booking import ConsultationBooking
from app.models.stylist_availability import StylistAvailability
from app.schemas.consultation import ConsultationCreate
from app.core.dependencies import get_current_user
from app.services.email_service import send_email

router = APIRouter(
    prefix="/consultations",
    tags=["Consultations"]
)
@router.post("/book")
def book_consultation(
    data: ConsultationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    slot = db.query(
        StylistAvailability
    ).filter(
        StylistAvailability.stylist_id == data.stylist_id,
        StylistAvailability.available_date == data.booking_date,
        StylistAvailability.available_time == data.booking_time
    ).first()

    if not slot:
        raise HTTPException(
            status_code=404,
            detail="Slot not available"
        )

    existing = db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.stylist_id == data.stylist_id,
        ConsultationBooking.booking_date == data.booking_date,
        ConsultationBooking.booking_time == data.booking_time,
        ConsultationBooking.status == "scheduled"
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Selected slot already booked"
        )

    booking = ConsultationBooking(
        customer_id=current_user.id,
        stylist_id=data.stylist_id,
        booking_date=data.booking_date,
        booking_time=data.booking_time,
        status="scheduled"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)
    send_email(
    to_email=current_user.email,
    subject="Consultation Confirmed",
    body=f"""
Your stylist consultation is confirmed.

Date: {data.booking_date}

Time: {data.booking_time}
"""
)

    return booking
@router.get("/my-bookings")
def my_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.customer_id == current_user.id
    ).all()
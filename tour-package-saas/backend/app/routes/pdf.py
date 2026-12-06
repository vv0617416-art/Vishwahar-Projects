from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.booking import Booking
from app.models.package import TourPackage
from app.models.payment import Payment

from app.services.pdf_service import (
    generate_booking_confirmation_pdf,
    generate_payment_receipt_pdf,
    generate_travel_itinerary_pdf,
)

router = APIRouter()
@router.get("/booking/{booking_id}")
def booking_confirmation_pdf(
    booking_id: int,
    db: Session = Depends(get_db)
):
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id)
        .first()
    )

    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    pdf = generate_booking_confirmation_pdf(booking)

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=booking_{booking_id}.pdf"
        }
    )
@router.get("/payment/{payment_id}")
def payment_receipt_pdf(
    payment_id: int,
    db: Session = Depends(get_db)
):
    payment = (
        db.query(Payment)
        .filter(Payment.id == payment_id)
        .first()
    )

    if payment is None:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    pdf = generate_payment_receipt_pdf(payment)

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=payment_{payment_id}.pdf"
        }
    )
@router.get("/itinerary/{booking_id}")
def travel_itinerary_pdf(
    booking_id: int,
    db: Session = Depends(get_db)
):
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id)
        .first()
    )

    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    package = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.package_id
        )
        .first()
    )

    if package is None:
        raise HTTPException(
            status_code=404,
            detail="Package not found"
        )

    pdf = generate_travel_itinerary_pdf(
        booking,
        package
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=itinerary_{booking_id}.pdf"
        }
    )
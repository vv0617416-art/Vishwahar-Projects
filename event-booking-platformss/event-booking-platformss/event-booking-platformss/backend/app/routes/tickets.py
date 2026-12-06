from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User

from app.utils.dependencies import (
    get_current_user
)

import qrcode

from reportlab.pdfgen import canvas

import os


router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)


@router.get("/{booking_id}")
def generate_ticket(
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

    event = db.query(Event).filter(
        Event.id == booking.event_id
    ).first()

    # QR DATA
    qr_data = f"""
    Booking ID: {booking.id}
    User ID: {booking.user_id}
    Event: {event.title}
    Quantity: {booking.quantity}
    """

    qr = qrcode.make(qr_data)

    qr_path = f"ticket_{booking.id}.png"

    qr.save(qr_path)

    # PDF
    pdf_path = f"ticket_{booking.id}.pdf"

    c = canvas.Canvas(pdf_path)

    c.setFont("Helvetica-Bold", 24)

    c.drawString(
        180,
        800,
        "Event Ticket"
    )

    c.setFont("Helvetica", 16)

    c.drawString(
        100,
        720,
        f"Booking ID: {booking.id}"
    )

    c.drawString(
        100,
        680,
        f"Event: {event.title}"
    )

    c.drawString(
        100,
        640,
        f"Location: {event.location}"
    )

    c.drawString(
        100,
        600,
        f"Quantity: {booking.quantity}"
    )

    c.drawString(
        100,
        560,
        f"Total Price: ₹ {booking.total_price}"
    )

    c.drawImage(
        qr_path,
        100,
        300,
        width=180,
        height=180
    )

    c.save()

    # DELETE QR AFTER PDF
    if os.path.exists(qr_path):

        os.remove(qr_path)

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=pdf_path
    )
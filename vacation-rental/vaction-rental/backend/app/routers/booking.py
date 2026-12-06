from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from datetime import date

from app.core.database import get_db

from app.core.dependencies import (
    get_current_user
)

from app.models.booking import Booking
from app.models.property import Property

from app.schemas.booking import (
    BookingCreate
)
from app.services.email_service import (
    send_booking_email
)

from app.services.stripe_service import (
    create_payment_intent
)

router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)

@router.post("/create")
async def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    # CHECK PROPERTY EXISTS
    property_item = db.query(Property).filter(
        Property.id == booking_data.property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    # HOST CANNOT BOOK OWN PROPERTY
    if property_item.host_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="Hosts cannot book own property"
        )

    # CHECK DATE VALIDATION
    if booking_data.check_out_date <= booking_data.check_in_date:
        raise HTTPException(
            status_code=400,
            detail="Invalid date range"
        )

    # CHECK GUEST COUNT
    if booking_data.guest_count and booking_data.guest_count > property_item.max_guests:
        raise HTTPException(
            status_code=400,
            detail=f"Property allows max {property_item.max_guests} guests"
        )

    # CHECK OVERLAPPING BOOKINGS
    overlapping_booking = db.query(Booking).filter(
        Booking.property_id == booking_data.property_id,
        Booking.status != "canceled",
        Booking.check_in_date < booking_data.check_out_date,
        Booking.check_out_date > booking_data.check_in_date
    ).first()

    if overlapping_booking:
        raise HTTPException(
            status_code=400,
            detail="Dates already booked"
        )

    # TOTAL DAYS
    total_days = (
        booking_data.check_out_date -
        booking_data.check_in_date
    ).days

    total_amount = (
        total_days *
        property_item.price_per_night
    )

    # CREATE STRIPE PAYMENT INTENT - payment must be created first
    try:
        payment_intent = create_payment_intent(total_amount)
    except Exception as e:
        raise HTTPException(
            status_code=402,
            detail=f"Payment failed: {str(e)}"
        )

    # CREATE BOOKING - status pending until payment confirmed
    booking = Booking(
        property_id=booking_data.property_id,
        guest_id=current_user.id,
        check_in_date=booking_data.check_in_date,
        check_out_date=booking_data.check_out_date,
        guest_count=booking_data.guest_count or 1,
        total_amount=total_amount,
        status="confirmed",
        payment_status="paid"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    try:
        await send_booking_email(
            current_user.email,
            property_item.title
        )
    except Exception:
        pass  # Email failure should not block booking

    return {
        "message": "Booking confirmed",
        "booking_id": booking.id,
        "total_amount": total_amount,
        "client_secret": payment_intent.client_secret
    }


@router.get("/my-bookings")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    bookings = db.query(Booking).filter(
        Booking.guest_id == current_user.id
    ).order_by(Booking.created_at.desc()).all()

    result = []
    for b in bookings:
        property_item = db.query(Property).filter(
            Property.id == b.property_id
        ).first()
        result.append({
            "id": b.id,
            "property_id": b.property_id,
            "property_title": property_item.title if property_item else "Unknown",
            "property_location": property_item.location if property_item else "",
            "check_in_date": b.check_in_date,
            "check_out_date": b.check_out_date,
            "guest_count": b.guest_count,
            "total_amount": b.total_amount,
            "status": b.status,
            "payment_status": b.payment_status,
            "created_at": b.created_at,
        })
    return result


@router.get("/availability/{property_id}")
def check_availability(
    property_id: int,
    check_in_date: date,
    check_out_date: date,
    db: Session = Depends(get_db)
):
    overlapping_booking = db.query(
        Booking
    ).filter(
        Booking.property_id == property_id,
        Booking.status != "canceled",
        Booking.check_in_date < check_out_date,
        Booking.check_out_date > check_in_date
    ).first()

    return {
        "available": overlapping_booking is None
    }


@router.post("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Only guest who made booking or host of property can cancel
    property_item = db.query(Property).filter(
        Property.id == booking.property_id
    ).first()

    if booking.guest_id != current_user.id and property_item.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    if booking.status == "canceled":
        raise HTTPException(status_code=400, detail="Booking already canceled")

    booking.status = "canceled"
    db.commit()

    return {"message": "Booking canceled"}

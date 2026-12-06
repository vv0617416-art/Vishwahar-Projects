from fastapi import (
    APIRouter,
    Depends
)

from sqlalchemy.orm import Session
from sqlalchemy import func

from datetime import date

from app.core.database import get_db

from app.core.dependencies import (
    get_current_user
)

from app.models.booking import Booking
from app.models.property import Property

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

# HOST DASHBOARD
@router.get("/host")
def host_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    properties = db.query(Property).filter(
        Property.host_id == current_user.id
    ).all()

    property_ids = [p.id for p in properties]

    total_bookings = db.query(Booking).filter(
        Booking.property_id.in_(property_ids)
    ).count()

    total_revenue = db.query(
        func.sum(Booking.total_amount)
    ).filter(
        Booking.property_id.in_(property_ids),
        Booking.payment_status == "paid"
    ).scalar()

    upcoming_stays = db.query(Booking).filter(
        Booking.property_id.in_(property_ids),
        Booking.status == "confirmed",
        Booking.check_out_date >= date.today()
    ).count()

    # RECENT BOOKINGS WITH DETAILS
    recent_bookings = db.query(Booking).filter(
        Booking.property_id.in_(property_ids)
    ).order_by(Booking.created_at.desc()).limit(10).all()

    booking_list = []
    for b in recent_bookings:
        prop = db.query(Property).filter(Property.id == b.property_id).first()
        booking_list.append({
            "id": b.id,
            "property_title": prop.title if prop else "",
            "check_in_date": b.check_in_date,
            "check_out_date": b.check_out_date,
            "guest_count": b.guest_count,
            "total_amount": b.total_amount,
            "status": b.status,
            "payment_status": b.payment_status,
        })

    return {
        "total_properties": len(properties),
        "total_bookings": total_bookings,
        "total_revenue": total_revenue or 0,
        "upcoming_stays": upcoming_stays,
        "recent_bookings": booking_list,
    }

# GUEST DASHBOARD
@router.get("/guest")
def guest_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    bookings = db.query(Booking).filter(
        Booking.guest_id == current_user.id
    ).order_by(Booking.created_at.desc()).all()

    upcoming_trips = db.query(Booking).filter(
        Booking.guest_id == current_user.id,
        Booking.status == "confirmed",
        Booking.check_out_date >= date.today()
    ).count()

    # INCLUDE PROPERTY TITLE IN BOOKING HISTORY
    booking_history = []
    for b in bookings:
        prop = db.query(Property).filter(Property.id == b.property_id).first()
        booking_history.append({
            "id": b.id,
            "property_id": b.property_id,
            "property_title": prop.title if prop else "Unknown",
            "property_location": prop.location if prop else "",
            "check_in_date": b.check_in_date,
            "check_out_date": b.check_out_date,
            "guest_count": b.guest_count,
            "total_amount": b.total_amount,
            "status": b.status,
            "payment_status": b.payment_status,
            "created_at": b.created_at,
        })

    return {
        "total_bookings": len(bookings),
        "upcoming_trips": upcoming_trips,
        "booking_history": booking_history
    }

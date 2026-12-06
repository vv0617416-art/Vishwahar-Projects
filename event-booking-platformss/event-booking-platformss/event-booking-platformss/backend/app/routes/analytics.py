from fastapi import (
    APIRouter,
    Depends
)

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.event import Event
from app.models.booking import Booking
from app.models.payment import Payment

from app.utils.dependencies import (
    admin_only
)

router = APIRouter(
    prefix="/admin/analytics",
    tags=["Analytics"]
)


# EVENT ANALYTICS
@router.get("/events")
def event_analytics(
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):

    total_events = db.query(Event).count()

    total_bookings = db.query(Booking).count()

    total_users = db.query(Booking.user_id).distinct().count()

    return {
        "total_events": total_events,
        "total_bookings": total_bookings,
        "total_users": total_users
    }


# REVENUE ANALYTICS
@router.get("/revenue")
def revenue_analytics(
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):

    total_revenue = db.query(
        func.sum(Payment.amount)
    ).filter(
        Payment.status == "paid"
    ).scalar()

    if total_revenue is None:
        total_revenue = 0

    return {
        "total_revenue": total_revenue
    }
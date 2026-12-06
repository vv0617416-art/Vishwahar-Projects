from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from typing import List
from pydantic import BaseModel

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.booking import Booking
from app.models.property import Property

router = APIRouter(
    prefix="/availability",
    tags=["Availability"]
)

class BlockDatesRequest(BaseModel):
    property_id: int
    dates: List[date]

# GET BOOKED DATES FOR A PROPERTY
@router.get("/{property_id}")
def get_availability(
    property_id: int,
    db: Session = Depends(get_db)
):
    property_item = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property_item:
        raise HTTPException(status_code=404, detail="Property not found")

    # Get all active bookings
    bookings = db.query(Booking).filter(
        Booking.property_id == property_id,
        Booking.status != "canceled",
        Booking.check_out_date >= date.today()
    ).all()

    # Build list of booked date ranges
    booked_ranges = []
    for b in bookings:
        booked_ranges.append({
            "check_in": b.check_in_date,
            "check_out": b.check_out_date,
        })

    return {
        "property_id": property_id,
        "booked_ranges": booked_ranges,
    }

# CHECK SPECIFIC DATE RANGE AVAILABILITY
@router.get("/{property_id}/check")
def check_availability(
    property_id: int,
    check_in: date,
    check_out: date,
    db: Session = Depends(get_db)
):
    overlapping = db.query(Booking).filter(
        Booking.property_id == property_id,
        Booking.status != "canceled",
        Booking.check_in_date < check_out,
        Booking.check_out_date > check_in
    ).first()

    return {"available": overlapping is None}

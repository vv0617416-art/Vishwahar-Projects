from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.booking import Booking
from app.models.property import Property
from app.schemas.booking import BookingCreate, BookingOut
from app.core.deps import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/bookings", tags=["Bookings"])


# 📌 CREATE BOOKING (tenant) — எப்பவும் "pending"-ஆ create ஆகும்
@router.post("/", response_model=BookingOut)
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    property = db.query(Property).filter(Property.id == booking.property_id).first()
    if not property:
        raise HTTPException(status_code=404, detail="Property not found")

    new_booking = Booking(
        user_id=user.id,
        property_id=booking.property_id,
        tenant_id=user.tenant_id,
        status="pending"  # 🔒 எப்பவும் pending — admin மட்டும் approve/reject பண்ணுவார்
    )

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    return new_booking


# 📋 MY BOOKINGS (tenant)
@router.get("/me", response_model=list[BookingOut])
def my_bookings(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(Booking).filter(Booking.user_id == user.id).all()


# 🔥 ADMIN — VIEW ALL BOOKINGS
@router.get("/", response_model=list[BookingOut])
def get_all_bookings(
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)
):
    return db.query(Booking).all()


# 🔥 ADMIN ONLY — APPROVE OR REJECT
@router.put("/{booking_id}", response_model=BookingOut)
def update_booking_status(
    booking_id: int,
    status: str,
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)  # 🔐 admin மட்டும்
):
    # status validate — approved / rejected மட்டும் allow
    if status not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be 'approved' or 'rejected'")

    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # already processed-ஆ இருந்தா மீண்டும் change பண்ண வேண்டாம்
    if booking.status != "pending":
        raise HTTPException(status_code=400, detail=f"Booking already {booking.status}")

    booking.status = status
    db.commit()
    db.refresh(booking)
    return booking

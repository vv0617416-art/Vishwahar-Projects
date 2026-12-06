from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.package import TourPackage
from app.schemas.booking import BookingCreate, BookingUpdate


def create_booking(
    booking: BookingCreate,
    customer_id: int,
    db: Session
):
    package = (
        db.query(TourPackage)
        .filter(TourPackage.id == booking.package_id)
        .first()
    )

    if package is None:
        return None

    if package.available_slots < booking.travelers_count:
        return "FULL"

    total_amount = (
        package.package_price *
        booking.travelers_count
    )

    new_booking = Booking(
        customer_id=customer_id,
        package_id=booking.package_id,
        travelers_count=booking.travelers_count,
        total_amount=total_amount,
        booking_status="pending",
        payment_status="pending"
    )

    db.add(new_booking)

    package.available_slots -= booking.travelers_count

    db.commit()
    db.refresh(new_booking)

    return new_booking


def get_my_bookings(
    customer_id: int,
    db: Session
):
    return (
        db.query(Booking)
        .filter(
            Booking.customer_id == customer_id
        )
        .all()
    )


def get_booking_by_id(
    booking_id: int,
    customer_id: int,
    db: Session
):
    return (
        db.query(Booking)
        .filter(
            Booking.id == booking_id,
            Booking.customer_id == customer_id
        )
        .first()
    )


def update_booking_status(
    booking_id: int,
    booking: BookingUpdate,
    db: Session
):
    db_booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if db_booking is None:
        return None

    update_data = booking.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(
            db_booking,
            key,
            value
        )

    db.commit()
    db.refresh(db_booking)

    return db_booking


def cancel_booking(
    booking_id: int,
    customer_id: int,
    db: Session
):
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id,
            Booking.customer_id == customer_id
        )
        .first()
    )

    if booking is None:
        return None

    package = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.package_id
        )
        .first()
    )

    if package:
        package.available_slots += booking.travelers_count

    booking.booking_status = "cancelled"

    db.commit()

    return booking
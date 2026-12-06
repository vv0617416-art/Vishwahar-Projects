from sqlalchemy.orm import Session

from app.models.traveler import Traveler
from app.models.booking import Booking
from app.schemas.traveler import TravelerCreate


def add_traveler(
    booking_id: int,
    traveler: TravelerCreate,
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

    new_traveler = Traveler(
        booking_id=booking_id,
        full_name=traveler.full_name,
        age=traveler.age,
        passport_number=traveler.passport_number
    )

    db.add(new_traveler)
    db.commit()
    db.refresh(new_traveler)

    return new_traveler


def get_booking_travelers(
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

    return (
        db.query(Traveler)
        .filter(
            Traveler.booking_id == booking_id
        )
        .all()
    )


def update_traveler_document(
    traveler_id: int,
    document_url: str,
    customer_id: int,
    db: Session
):
    traveler = (
        db.query(Traveler)
        .join(
            Booking,
            Traveler.booking_id == Booking.id
        )
        .filter(
            Traveler.id == traveler_id,
            Booking.customer_id == customer_id
        )
        .first()
    )

    if traveler is None:
        return None

    traveler.document_url = document_url

    db.commit()
    db.refresh(traveler)

    return traveler
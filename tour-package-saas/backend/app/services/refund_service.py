from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.payment import Payment
from app.models.refund import Refund


def create_refund(
    booking_id: int,
    refund_amount: float,
    db: Session
):
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id)
        .first()
    )

    if booking is None:
        return None

    payment = (
        db.query(Payment)
        .filter(Payment.booking_id == booking_id)
        .first()
    )

    if payment is None:
        return "PAYMENT_NOT_FOUND"

    refund = Refund(
        booking_id=booking_id,
        refund_amount=refund_amount,
        refund_status="refund_initiated"
    )

    db.add(refund)

    booking.booking_status = "cancelled"
    booking.payment_status = "refund_initiated"

    db.commit()
    db.refresh(refund)

    return refund


def get_refund_by_booking(
    booking_id: int,
    db: Session
):
    return (
        db.query(Refund)
        .filter(
            Refund.booking_id == booking_id
        )
        .first()
    )


def complete_refund(
    refund_id: int,
    db: Session
):
    refund = (
        db.query(Refund)
        .filter(
            Refund.id == refund_id
        )
        .first()
    )

    if refund is None:
        return None

    refund.refund_status = "refund_completed"

    db.commit()
    db.refresh(refund)

    return refund
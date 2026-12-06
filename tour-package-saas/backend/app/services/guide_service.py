from sqlalchemy.orm import Session

from app.models.assignment import GuideAssignment
from app.models.booking import Booking
from app.models.guide import TourGuide
from app.models.traveler import Traveler
from app.models.user import User


def assign_guide(
    package_id: int,
    guide_id: int,
    db: Session
):
    guide = (
        db.query(TourGuide)
        .filter(TourGuide.id == guide_id)
        .first()
    )

    if guide is None:
        return None

    assignment = GuideAssignment(
        package_id=package_id,
        guide_id=guide_id,
        assignment_status="assigned"
    )

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return assignment


def get_assigned_trips(
    guide_id: int,
    db: Session
):
    return (
        db.query(GuideAssignment)
        .filter(
            GuideAssignment.guide_id == guide_id
        )
        .all()
    )


def get_trip_travelers(
    package_id: int,
    db: Session
):
    bookings = (
        db.query(Booking)
        .filter(
            Booking.package_id == package_id
        )
        .all()
    )

    traveler_list = []

    for booking in bookings:

        travelers = (
            db.query(Traveler)
            .filter(
                Traveler.booking_id == booking.id
            )
            .all()
        )

        traveler_list.extend(travelers)

    return traveler_list


def update_trip_status(
    assignment_id: int,
    status: str,
    db: Session
):
    assignment = (
        db.query(GuideAssignment)
        .filter(
            GuideAssignment.id == assignment_id
        )
        .first()
    )

    if assignment is None:
        return None

    assignment.assignment_status = status

    db.commit()
    db.refresh(assignment)

    return assignment


def get_all_guides(
    db: Session
):
    guides = (
        db.query(TourGuide)
        .join(User, TourGuide.user_id == User.id)
        .all()
    )

    result = []

    for guide in guides:

        result.append(
            {
                "id": guide.id,
                "user_id": guide.user_id,
                "specialization": guide.specialization,
                "guide_name": guide.user.name
            }
        )

    return result
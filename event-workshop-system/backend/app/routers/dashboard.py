from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_admin

from app.models.registration import (
    Registration,
    RegistrationStatus,
)

from app.models.payment import (
    Payment,
    PaymentStatus,
)

from app.models.user import User
from app.models.workshop import Workshop


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    total_workshops = (
        db.query(Workshop)
        .count()
    )

    total_registrations = (
        db.query(Registration)
        .filter(
            Registration.status
            != RegistrationStatus.CANCELLED
        )
        .count()
    )

    total_participants = (
        db.query(User)
        .filter(
            User.role == "participant"
        )
        .count()
    )

    total_revenue = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0,
            )
        )
        .filter(
            Payment.status == PaymentStatus.SUCCESS
        )
        .scalar()
    )

    return {
        "total_workshops": total_workshops,
        "total_registrations": total_registrations,
        "total_participants": total_participants,
        "total_revenue": total_revenue,
    }


@router.get("/popular-workshop")
def get_popular_workshop(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    result = (
        db.query(
            Workshop.id,
            Workshop.title,
            func.count(
                Registration.id
            ).label("participant_count"),
        )
        .join(
            Registration,
            Registration.workshop_id
            == Workshop.id,
        )
        .filter(
            Registration.status
            != RegistrationStatus.CANCELLED
        )
        .group_by(
            Workshop.id,
            Workshop.title,
        )
        .order_by(
            func.count(
                Registration.id
            ).desc()
        )
        .first()
    )

    if result is None:
        return {
            "message": "No registrations found"
        }

    return {
        "workshop_id": result.id,
        "workshop_title": result.title,
        "participant_count": result.participant_count,
    }


@router.get("/participants-per-workshop")
def get_participants_per_workshop(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    results = (
        db.query(
            Workshop.id,
            Workshop.title,
            func.count(
                Registration.id
            ).label("participant_count"),
        )
        .outerjoin(
            Registration,
            Registration.workshop_id
            == Workshop.id,
        )
        .filter(
            (Registration.status != RegistrationStatus.CANCELLED)
            | (Registration.id.is_(None))
        )
        .group_by(
            Workshop.id,
            Workshop.title,
        )
        .order_by(
            Workshop.date.asc()
        )
        .all()
    )

    return [
        {
            "workshop_id": result.id,
            "workshop_title": result.title,
            "participant_count": result.participant_count,
        }
        for result in results
    ]


@router.get("/available-seats")
def get_available_seats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    results = (
        db.query(
            Workshop.id,
            Workshop.title,
            Workshop.capacity,
            Workshop.available_seats,
        )
        .order_by(
            Workshop.date.asc()
        )
        .all()
    )

    return [
        {
            "workshop_id": result.id,
            "workshop_title": result.title,
            "capacity": result.capacity,
            "available_seats": result.available_seats,
        }
        for result in results
    ]


@router.get("/monthly-registrations")
def get_monthly_registrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    results = (
        db.query(
            func.date_format(
                Registration.created_at,
                "%Y-%m",
            ).label("month"),
            func.count(
                Registration.id
            ).label("registration_count"),
        )
        .filter(
            Registration.status
            != RegistrationStatus.CANCELLED
        )
        .group_by(
            func.date_format(
                Registration.created_at,
                "%Y-%m",
            )
        )
        .order_by(
            func.date_format(
                Registration.created_at,
                "%Y-%m",
            )
        )
        .all()
    )

    return [
        {
            "month": result.month,
            "registration_count": result.registration_count,
        }
        for result in results
    ]
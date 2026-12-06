from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_admin

from app.models.registration import (
    Registration,
    RegistrationStatus,
)

from app.models.user import User
from app.models.workshop import Workshop

from app.schemas.registration import RegistrationResponse

from app.services.email import send_email


router = APIRouter(
    prefix="/registrations",
    tags=["Registrations"],
)


@router.post(
    "/{workshop_id}",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_registration(
    workshop_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workshop = (
        db.query(Workshop)
        .filter(Workshop.id == workshop_id)
        .first()
    )

    if workshop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workshop not found",
        )

    existing_registration = (
        db.query(Registration)
        .filter(
            Registration.user_id == current_user.id,
            Registration.workshop_id == workshop_id,
        )
        .first()
    )

    if existing_registration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already registered for this workshop",
        )

    now = datetime.now(timezone.utc)

    workshop_start = datetime.combine(
        workshop.date,
        workshop.start_time,
    ).replace(tzinfo=timezone.utc)

    if now >= workshop_start:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is closed because the workshop has started",
        )

    if workshop.status.value in ["cancelled", "completed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is not available for this workshop",
        )

    if workshop.available_seats <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workshop is full",
        )

    registration = Registration(
        user_id=current_user.id,
        workshop_id=workshop_id,
        status=RegistrationStatus.PENDING,
    )

    workshop.available_seats -= 1

    db.add(registration)
    db.commit()
    db.refresh(registration)

    return registration


@router.get(
    "",
    response_model=list[RegistrationResponse],
)
def get_registrations(
    page: int = Query(
        default=1,
        ge=1,
    ),
    limit: int = Query(
        default=10,
        ge=1,
        le=100,
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Registration)

    if current_user.role.value != "admin":
        query = query.filter(
            Registration.user_id == current_user.id
        )

    offset = (page - 1) * limit

    registrations = (
        query
        .order_by(Registration.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return registrations


@router.get(
    "/{registration_id}",
    response_model=RegistrationResponse,
)
def get_registration(
    registration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    registration = (
        db.query(Registration)
        .filter(
            Registration.id == registration_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found",
        )

    if (
        current_user.role.value != "admin"
        and registration.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own registration",
        )

    return registration


@router.delete(
    "/{registration_id}",
)
def cancel_registration(
    registration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    registration = (
        db.query(Registration)
        .filter(
            Registration.id == registration_id
        )
        .first()
    )

    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found",
        )

    if (
        current_user.role.value != "admin"
        and registration.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only cancel your own registration",
        )

    if registration.status == RegistrationStatus.CANCELLED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is already cancelled",
        )

    workshop = (
        db.query(Workshop)
        .filter(
            Workshop.id == registration.workshop_id
        )
        .first()
    )

    registration.status = RegistrationStatus.CANCELLED

    if workshop:
        workshop.available_seats += 1

        if workshop.available_seats > workshop.capacity:
            workshop.available_seats = workshop.capacity

    db.commit()

    send_email(
        to_email=registration.user.email,
        subject="Workshop Registration Cancelled",
        body=(
            f"Hello {registration.user.name},\n\n"
            f"Your registration for "
            f"{registration.workshop.title} "
            f"has been cancelled successfully.\n\n"
            f"Workshop: {registration.workshop.title}\n"
            f"Date: {registration.workshop.date}\n"
            f"Registration Status: Cancelled\n\n"
            f"Thank you."
        ),
    )

    return {
        "message": "Registration cancelled successfully"
    }
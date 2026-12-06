from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.doctor import DoctorProfile
from app.models.availability import DoctorAvailability

from app.schemas.availability import (
    AvailabilityCreate,
    AvailabilityUpdate,
    AvailabilityResponse
)


router = APIRouter(
    prefix="/doctors",
    tags=["Doctor Availability"]
)


@router.post(
    "/availability",
    response_model=AvailabilityResponse,
    status_code=201
)
def create_availability(
    availability_data: AvailabilityCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):

    doctor = db.query(DoctorProfile).filter(
        DoctorProfile.id == availability_data.doctor_id,
        DoctorProfile.user_id == current_user["user_id"],
        DoctorProfile.is_active == True
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor profile not found"
        )

    overlapping = db.query(DoctorAvailability).filter(
        DoctorAvailability.doctor_id == doctor.id,
        DoctorAvailability.day_of_week == availability_data.day_of_week,
        DoctorAvailability.start_time < availability_data.end_time,
        DoctorAvailability.end_time > availability_data.start_time
    ).first()

    if overlapping:
        raise HTTPException(
            status_code=409,
            detail="Working hours overlap with existing availability"
        )

    availability = DoctorAvailability(
        doctor_id=doctor.id,
        day_of_week=availability_data.day_of_week,
        start_time=availability_data.start_time,
        end_time=availability_data.end_time,
        slot_duration_minutes=availability_data.slot_duration_minutes,
        is_available=availability_data.is_available
    )

    db.add(availability)
    db.commit()
    db.refresh(availability)

    return availability


@router.get(
    "/{doctor_id}/availability",
    response_model=list[AvailabilityResponse]
)
def get_doctor_availability(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin", "Doctor", "Patient")
    )
):

    doctor = db.query(DoctorProfile).filter(
        DoctorProfile.id == doctor_id,
        DoctorProfile.is_active == True
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    return db.query(DoctorAvailability).filter(
        DoctorAvailability.doctor_id == doctor_id,
        DoctorAvailability.is_available == True
    ).order_by(
        DoctorAvailability.day_of_week,
        DoctorAvailability.start_time
    ).all()


@router.put(
    "/availability/{availability_id}",
    response_model=AvailabilityResponse
)
def update_availability(
    availability_id: int,
    availability_data: AvailabilityUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):

    availability = db.query(DoctorAvailability).join(
        DoctorProfile,
        DoctorProfile.id == DoctorAvailability.doctor_id
    ).filter(
        DoctorAvailability.id == availability_id,
        DoctorProfile.user_id == current_user["user_id"]
    ).first()

    if not availability:
        raise HTTPException(
            status_code=404,
            detail="Availability not found"
        )

    overlapping = db.query(DoctorAvailability).filter(
        DoctorAvailability.doctor_id == availability.doctor_id,
        DoctorAvailability.day_of_week == availability.day_of_week,
        DoctorAvailability.id != availability.id,
        DoctorAvailability.start_time < availability_data.end_time,
        DoctorAvailability.end_time > availability_data.start_time
    ).first()

    if overlapping:
        raise HTTPException(
            status_code=409,
            detail="Working hours overlap with existing availability"
        )

    availability.start_time = availability_data.start_time
    availability.end_time = availability_data.end_time
    availability.slot_duration_minutes = availability_data.slot_duration_minutes
    availability.is_available = availability_data.is_available

    db.commit()
    db.refresh(availability)

    return availability
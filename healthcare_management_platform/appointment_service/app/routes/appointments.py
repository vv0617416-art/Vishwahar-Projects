
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.appointment import Appointment, AppointmentStatus

from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentStatusUpdate,
    AppointmentResponse
)

from app.services.doctor_client import (
    validate_doctor_schedule,
    get_doctor_profile_by_user
)


router = APIRouter(
    prefix="/appointments",
    tags=["Appointment Management"]
)


# --------------------------------------------------
# 1. Patient Book Appointment
# --------------------------------------------------

@router.post(
    "/",
    response_model=AppointmentResponse,
    status_code=status.HTTP_201_CREATED
)
def book_appointment(
    data: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Patient"))
):
    validate_doctor_schedule(
        doctor_id=data.doctor_id,
        appointment_date=data.appointment_date,
        appointment_time=data.appointment_time,
        token=current_user["token"]
    )

    existing_appointment = db.query(Appointment).filter(
        Appointment.doctor_id == data.doctor_id,
        Appointment.appointment_date == data.appointment_date,
        Appointment.appointment_time == data.appointment_time,
        Appointment.status.in_([
            AppointmentStatus.PENDING,
            AppointmentStatus.CONFIRMED
        ])
    ).first()

    if existing_appointment:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This appointment slot is already booked"
        )

    new_appointment = Appointment(
        patient_id=current_user["user_id"],
        doctor_id=data.doctor_id,
        appointment_date=data.appointment_date,
        appointment_time=data.appointment_time,
        reason=data.reason,
        status=AppointmentStatus.PENDING
    )

    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)

    return new_appointment


# --------------------------------------------------
# 2. Patient View Own Appointments
# --------------------------------------------------

@router.get(
    "/my",
    response_model=list[AppointmentResponse]
)
def get_my_appointments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Patient"))
):
    appointments = db.query(Appointment).filter(
        Appointment.patient_id == current_user["user_id"]
    ).order_by(
        Appointment.appointment_date.desc(),
        Appointment.appointment_time.desc()
    ).all()

    return appointments


# --------------------------------------------------
# 3. Doctor View Own Appointments
# --------------------------------------------------

@router.get(
    "/doctor",
    response_model=list[AppointmentResponse]
)
def get_doctor_appointments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):
    doctor = get_doctor_profile_by_user(
        user_id=current_user["user_id"],
        token=current_user["token"]
    )

    appointments = db.query(Appointment).filter(
        Appointment.doctor_id == doctor["id"]
    ).order_by(
        Appointment.appointment_date.asc(),
        Appointment.appointment_time.asc()
    ).all()

    return appointments


# --------------------------------------------------
# 4. Admin View All Appointments
# --------------------------------------------------

@router.get(
    "/",
    response_model=list[AppointmentResponse]
)
def get_all_appointments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    appointments = db.query(Appointment).order_by(
        Appointment.created_at.desc()
    ).all()

    return appointments


# --------------------------------------------------
# 5. Get Appointment By ID
# --------------------------------------------------

@router.get(
    "/{appointment_id}",
    response_model=AppointmentResponse
)
def get_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    role = current_user["role"]

    if role == "Patient":
        if appointment.patient_id != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot access this appointment"
            )

    elif role == "Doctor":
        doctor = get_doctor_profile_by_user(
            user_id=current_user["user_id"],
            token=current_user["token"]
        )

        if appointment.doctor_id != doctor["id"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot access this appointment"
            )

    elif role != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return appointment


# --------------------------------------------------
# 6. Doctor Confirm, Reject or Complete Appointment
# --------------------------------------------------

@router.patch(
    "/{appointment_id}/status",
    response_model=AppointmentResponse
)
def update_appointment_status(
    appointment_id: int,
    data: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):
    doctor = get_doctor_profile_by_user(
        user_id=current_user["user_id"],
        token=current_user["token"]
    )

    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    if appointment.doctor_id != doctor["id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot update another doctor's appointment"
        )

    # Pending appointment: Confirm or Reject
    if appointment.status == AppointmentStatus.PENDING:

        if data.status not in [
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.REJECTED
        ]:
            raise HTTPException(
                status_code=400,
                detail="Pending appointments can only be confirmed or rejected"
            )

    # Confirmed appointment: Mark as Completed
    elif appointment.status == AppointmentStatus.CONFIRMED:

        if data.status != AppointmentStatus.COMPLETED:
            raise HTTPException(
                status_code=400,
                detail="Confirmed appointments can only be marked as completed"
            )

    else:
        raise HTTPException(
            status_code=400,
            detail="This appointment cannot be updated"
        )

    appointment.status = data.status

    if data.doctor_notes:
        appointment.doctor_notes = data.doctor_notes

    db.commit()
    db.refresh(appointment)

    return appointment


# --------------------------------------------------
# 7. Patient Cancel Appointment
# --------------------------------------------------

@router.patch(
    "/{appointment_id}/cancel",
    response_model=AppointmentResponse
)
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Patient"))
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    if appointment.patient_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot cancel another patient's appointment"
        )

    if appointment.status not in [
        AppointmentStatus.PENDING,
        AppointmentStatus.CONFIRMED
    ]:
        raise HTTPException(
            status_code=400,
            detail="This appointment cannot be cancelled"
        )

    appointment.status = AppointmentStatus.CANCELLED

    db.commit()
    db.refresh(appointment)

    return appointment

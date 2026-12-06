from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.appointment import Appointment
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentBook,
    AppointmentUpdate,
    AppointmentResponse
)

from app.core.deps import get_current_user
from app.utils.email import send_email_sync


router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"]
)



@router.post(
    "/",
    response_model=AppointmentResponse
)
def create_appointment(
    appointment: AppointmentCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Receptionist":
        raise HTTPException(
            status_code=403,
            detail="Only Receptionist can create appointments"
        )

    patient = db.query(Patient).filter(
        Patient.id == appointment.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == appointment.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    existing = db.query(Appointment).filter(
        Appointment.doctor_id == appointment.doctor_id,
        Appointment.appointment_date == appointment.appointment_date,
        Appointment.appointment_time == appointment.appointment_time,
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Doctor already has an appointment at this time"
        )

    new_appointment = Appointment(
        hospital_id=current_user.hospital_id,
        patient_id=appointment.patient_id,
        doctor_id=appointment.doctor_id,
        appointment_date=appointment.appointment_date,
        appointment_time=appointment.appointment_time,
        status=appointment.status
    )

    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)

    background_tasks.add_task(
        send_email_sync,
        subject="Appointment Confirmation",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your appointment has been confirmed.\n\n"
            f"Doctor : {doctor.full_name}\n"
            f"Date : {appointment.appointment_date}\n"
            f"Time : {appointment.appointment_time}"
        )
    )

    return new_appointment




@router.post(
    "/book",
    response_model=AppointmentResponse
)
def book_appointment(
    appointment: AppointmentBook,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can book appointments"
        )

    patient = db.query(Patient).filter(
        Patient.email == current_user.email
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == appointment.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    existing = db.query(Appointment).filter(
        Appointment.doctor_id == appointment.doctor_id,
        Appointment.appointment_date == appointment.appointment_date,
        Appointment.appointment_time == appointment.appointment_time,
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Doctor already has an appointment at this time"
        )

    new_appointment = Appointment(
        hospital_id=appointment.hospital_id,
        patient_id=patient.id,
        doctor_id=appointment.doctor_id,
        appointment_date=appointment.appointment_date,
        appointment_time=appointment.appointment_time,
        status="Pending"
    )

    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)

    background_tasks.add_task(
        send_email_sync,
        subject="Appointment Request",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your appointment request has been submitted.\n\n"
            f"Doctor : {doctor.full_name}\n"
            f"Date : {appointment.appointment_date}\n"
            f"Time : {appointment.appointment_time}\n\n"
            f"Status : Pending"
        )
    )

    return new_appointment


@router.get(
    "/",
    response_model=list[AppointmentResponse]
)
def get_appointments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role == "Patient":

        patient = db.query(Patient).filter(
            Patient.email == current_user.email
        ).first()

        if not patient:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        return db.query(Appointment).filter(
            Appointment.patient_id == patient.id
        ).all()

    elif current_user.role in [
        "Receptionist",
        "Doctor",
        "Hospital Admin",
        "Super Admin",
    ]:

        return db.query(Appointment).filter(
            Appointment.hospital_id == current_user.hospital_id
        ).all()

    raise HTTPException(
        status_code=403,
        detail="Not authorized"
    )



@router.get(
    "/{appointment_id}",
    response_model=AppointmentResponse
)
def get_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    return appointment




@router.put(
    "/{appointment_id}",
    response_model=AppointmentResponse
)
def update_appointment(
    appointment_id: int,
    appointment: AppointmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role not in [
        "Receptionist",
        "Hospital Admin",
    ]:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    db_appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not db_appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    db_appointment.doctor_id = appointment.doctor_id
    db_appointment.appointment_date = appointment.appointment_date
    db_appointment.appointment_time = appointment.appointment_time
    db_appointment.status = appointment.status

    db.commit()
    db.refresh(db_appointment)

    return db_appointment



@router.delete("/{appointment_id}")
def delete_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )


    if current_user.role in [
        "Receptionist",
        "Hospital Admin",
    ]:

        db.delete(appointment)
        db.commit()

        return {
            "message": "Appointment deleted successfully"
        }


    if current_user.role == "Patient":

        patient = db.query(Patient).filter(
            Patient.email == current_user.email
        ).first()

        if not patient:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        if appointment.patient_id != patient.id:
            raise HTTPException(
                status_code=403,
                detail="You can delete only your own appointment"
            )

        db.delete(appointment)
        db.commit()

        return {
            "message": "Appointment cancelled successfully"
        }

    raise HTTPException(
        status_code=403,
        detail="Not authorized"
    )
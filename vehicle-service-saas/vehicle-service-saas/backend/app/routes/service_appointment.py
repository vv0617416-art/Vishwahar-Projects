from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.vehicle import Vehicle
from app.models.user import User
from app.models.service_appointment import ServiceAppointment
from app.schemas.service_appointment import (
    ServiceAppointmentCreate,
    ServiceAppointmentUpdate,
)

router = APIRouter(
    prefix="/appointments",
    tags=["Service Appointments"]
)


@router.post("/")
def create_appointment(
    appointment: ServiceAppointmentCreate,
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    customer = db.query(User).filter(
        User.id == appointment.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    new_appointment = ServiceAppointment(
        vehicle_id=appointment.vehicle_id,
        customer_id=appointment.customer_id,
        appointment_date=appointment.appointment_date,
        service_type=appointment.service_type,
        status="Pending"
    )

    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)

    return {
        "message": "Appointment created successfully",
        "id": new_appointment.id
    }


@router.get("/")
def get_all_appointments(db: Session = Depends(get_db)):
    return db.query(ServiceAppointment).all()


@router.get("/{appointment_id}")
def get_appointment(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    return appointment


@router.put("/{appointment_id}")
def update_appointment(
    appointment_id: int,
    updated_appointment: ServiceAppointmentUpdate,
    db: Session = Depends(get_db)
):
    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == updated_appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    customer = db.query(User).filter(
        User.id == updated_appointment.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    appointment.vehicle_id = updated_appointment.vehicle_id
    appointment.customer_id = updated_appointment.customer_id
    appointment.appointment_date = updated_appointment.appointment_date
    appointment.service_type = updated_appointment.service_type
    appointment.status = updated_appointment.status

    db.commit()
    db.refresh(appointment)

    return {
        "message": "Appointment updated successfully"
    }


@router.delete("/{appointment_id}")
def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    db.delete(appointment)
    db.commit()

    return {
        "message": "Appointment deleted successfully"
    }
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.dependencies import get_db
from app.models.doctor_profile import DoctorProfile
from app.models.patient_profile import PatientProfile
from app.models.appointment import Appointment
from app.models.payment import Payment

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)
@router.get("/admin")
def admin_dashboard(
    db: Session = Depends(get_db)
):
    total_doctors = db.query(
        DoctorProfile
    ).count()

    total_patients = db.query(
        PatientProfile
    ).count()

    total_appointments = db.query(
        Appointment
    ).count()

    total_revenue = db.query(
        func.sum(Payment.amount)
    ).scalar() or 0

    return {
        "total_doctors": total_doctors,
        "total_patients": total_patients,
        "total_appointments": total_appointments,
        "total_revenue": float(total_revenue)
    }
@router.get("/doctor")
def doctor_dashboard(
    db: Session = Depends(get_db)
):
    total_appointments = db.query(
        Appointment
    ).count()

    completed = db.query(
        Appointment
    ).filter(
        Appointment.status == "completed"
    ).count()

    return {
        "appointments": total_appointments,
        "completed": completed
    }
@router.get("/patient")
def patient_dashboard(
    db: Session = Depends(get_db)
):
    upcoming = db.query(
        Appointment
    ).filter(
        Appointment.status == "scheduled"
    ).count()

    return {
        "upcoming_appointments": upcoming
    }
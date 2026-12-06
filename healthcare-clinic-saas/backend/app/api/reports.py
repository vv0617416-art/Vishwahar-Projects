from fastapi import APIRouter
from fastapi import Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.dependencies import get_db

from app.models.payment import Payment
from app.models.appointment import Appointment
from app.models.doctor_profile import DoctorProfile
from app.models.patient_profile import PatientProfile

router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)
@router.get("/revenue")
def revenue_report(
    db: Session = Depends(get_db)
):
    total_revenue = db.query(
        func.sum(Payment.amount)
    ).scalar() or 0

    total_payments = db.query(
        Payment
    ).count()

    return {
        "total_revenue": float(total_revenue),
        "total_payments": total_payments
    }
@router.get("/appointments")
def appointment_report(
    db: Session = Depends(get_db)
):
    total = db.query(
        Appointment
    ).count()

    completed = db.query(
        Appointment
    ).filter(
        Appointment.status == "completed"
    ).count()

    scheduled = db.query(
        Appointment
    ).filter(
        Appointment.status == "scheduled"
    ).count()

    return {
        "total": total,
        "completed": completed,
        "scheduled": scheduled
    }
@router.get("/doctors")
def doctor_report(
    db: Session = Depends(get_db)
):
    return {
        "total_doctors":
        db.query(
            DoctorProfile
        ).count()
    }
@router.get("/patients")
def patient_report(
    db: Session = Depends(get_db)
):
    return {
        "total_patients":
        db.query(
            PatientProfile
        ).count()
    }
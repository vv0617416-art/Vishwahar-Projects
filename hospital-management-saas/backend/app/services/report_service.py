from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.appointment import Appointment
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.department import Department




def get_revenue_report(db: Session):

    total_revenue = (
        db.query(
            func.coalesce(
                func.sum(Invoice.total_amount),
                0
            )
        ).scalar()
    )

    total_paid = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.payment_status == "Paid"
        )
        .scalar()
    )

    total_pending = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.payment_status == "Pending"
        )
        .scalar()
    )

    total_failed = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.payment_status == "Failed"
        )
        .scalar()
    )

    return {
        "total_revenue": total_revenue,
        "total_paid": total_paid,
        "total_pending": total_pending,
        "total_failed": total_failed,
    }




def get_appointment_report(db: Session):

    total = db.query(Appointment).count()

    scheduled = (
        db.query(Appointment)
        .filter(
            Appointment.status == "Scheduled"
        )
        .count()
    )

    completed = (
        db.query(Appointment)
        .filter(
            Appointment.status == "Completed"
        )
        .count()
    )

    cancelled = (
        db.query(Appointment)
        .filter(
            Appointment.status == "Cancelled"
        )
        .count()
    )

    return {
        "total_appointments": total,
        "scheduled": scheduled,
        "completed": completed,
        "cancelled": cancelled,
    }



def get_patient_report(db: Session):

    total = db.query(Patient).count()

    male = (
        db.query(Patient)
        .filter(
            Patient.gender == "Male"
        )
        .count()
    )

    female = (
        db.query(Patient)
        .filter(
            Patient.gender == "Female"
        )
        .count()
    )

    other = (
        db.query(Patient)
        .filter(
            Patient.gender == "Other"
        )
        .count()
    )

    return {
        "total_patients": total,
        "male": male,
        "female": female,
        "other": other,
    }




def get_doctor_report(db: Session):

    total_doctors = db.query(Doctor).count()

    total_departments = db.query(
        Department
    ).count()

    active_doctors = total_doctors

    return {
        "total_doctors": total_doctors,
        "active_doctors": active_doctors,
        "total_departments": total_departments,
    }
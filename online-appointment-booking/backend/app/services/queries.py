from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.appointment import Appointment
from app.models.service import Service
from app.models.payment import Payment, PaymentStatus



def get_total_appointments_per_service(db: Session):
    return (
        db.query(
            Service.id,
            Service.name,
            func.count(Appointment.id).label("total_appointments"),
        )
        .outerjoin(
            Appointment,
            Appointment.service_id == Service.id,
        )
        .group_by(
            Service.id,
            Service.name,
        )
        .all()
    )




def get_most_booked_service(db: Session):
    return (
        db.query(
            Service.id,
            Service.name,
            func.count(Appointment.id).label("total_bookings"),
        )
        .join(
            Appointment,
            Appointment.service_id == Service.id,
        )
        .group_by(
            Service.id,
            Service.name,
        )
        .order_by(
            func.count(Appointment.id).desc()
        )
        .first()
    )



def get_total_revenue(db: Session):
    return (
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




def get_customer_appointment_history(
    db: Session,
    customer_id: int,
):
    return (
        db.query(Appointment)
        .filter(
            Appointment.customer_id == customer_id
        )
        .order_by(
            Appointment.created_at.desc()
        )
        .all()
    )




def get_daily_appointment_count(db: Session):
    return (
        db.query(
            Appointment.created_at,
            func.count(Appointment.id).label(
                "total_appointments"
            ),
        )
        .group_by(
            Appointment.created_at
        )
        .order_by(
            Appointment.created_at.desc()
        )
        .all()
    )
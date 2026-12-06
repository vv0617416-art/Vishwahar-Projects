from math import ceil

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin

from app.models.user import User
from app.models.service import Service
from app.models.appointment import Appointment, AppointmentStatus
from app.models.availability_slot import AvailabilitySlot
from app.models.payment import Payment, PaymentStatus

from app.schemas.admin import (
    AdminDashboardResponse,
    AdminAppointmentResponse,
    AdminAppointmentListResponse,
    AdminPaymentResponse,
    AdminPaymentListResponse,
)


router = APIRouter(
    prefix="/admin",
    tags=["Admin Dashboard"],
)



@router.get(
    "/dashboard",
    response_model=AdminDashboardResponse,
)
def get_admin_dashboard(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    total_services = (
        db.query(func.count(Service.id))
        .scalar()
        or 0
    )

    total_appointments = (
        db.query(func.count(Appointment.id))
        .scalar()
        or 0
    )

    completed_appointments = (
        db.query(func.count(Appointment.id))
        .filter(
            Appointment.status == AppointmentStatus.COMPLETED
        )
        .scalar()
        or 0
    )

    cancelled_appointments = (
        db.query(func.count(Appointment.id))
        .filter(
            Appointment.status == AppointmentStatus.CANCELLED
        )
        .scalar()
        or 0
    )

    total_revenue = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.status == PaymentStatus.SUCCESS
        )
        .scalar()
        or 0
    )

    return AdminDashboardResponse(
        total_services=total_services,
        total_appointments=total_appointments,
        completed_appointments=completed_appointments,
        cancelled_appointments=cancelled_appointments,
        total_revenue=total_revenue,
    )




@router.get(
    "/appointments",
    response_model=AdminAppointmentListResponse,
)
def get_admin_appointments(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    total = (
        db.query(func.count(Appointment.id))
        .scalar()
        or 0
    )

    offset = (page - 1) * limit

    appointments = (
        db.query(
            Appointment,
            User,
            Service,
            AvailabilitySlot,
        )
        .join(
            User,
            Appointment.customer_id == User.id,
        )
        .join(
            Service,
            Appointment.service_id == Service.id,
        )
        .join(
            AvailabilitySlot,
            Appointment.slot_id == AvailabilitySlot.id,
        )
        .order_by(
            Appointment.created_at.desc()
        )
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = []

    for appointment, customer, service, slot in appointments:
        items.append(
            AdminAppointmentResponse(
                id=appointment.id,
                customer_id=customer.id,
                customer_name=customer.name,
                customer_email=customer.email,
                service_id=service.id,
                service_name=service.name,
                appointment_date=slot.date,
                start_time=slot.start_time,
                end_time=slot.end_time,
                status=appointment.status.value,
                notes=appointment.notes,
                created_at=appointment.created_at,
            )
        )

    total_pages = ceil(total / limit) if total > 0 else 0

    return AdminAppointmentListResponse(
        items=items,
        page=page,
        limit=limit,
        total=total,
        total_pages=total_pages,
    )




@router.get(
    "/payments",
    response_model=AdminPaymentListResponse,
)
def get_admin_payments(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    total = (
        db.query(func.count(Payment.id))
        .scalar()
        or 0
    )

    offset = (page - 1) * limit

    payments = (
        db.query(
            Payment,
            Appointment,
            User,
            Service,
        )
        .join(
            Appointment,
            Payment.appointment_id == Appointment.id,
        )
        .join(
            User,
            Appointment.customer_id == User.id,
        )
        .join(
            Service,
            Appointment.service_id == Service.id,
        )
        .order_by(
            Payment.created_at.desc()
        )
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = []

    for payment, appointment, customer, service in payments:
        items.append(
            AdminPaymentResponse(
                id=payment.id,
                appointment_id=appointment.id,
                customer_name=customer.name,
                customer_email=customer.email,
                service_name=service.name,
                amount=payment.amount,
                currency=payment.currency,
                status=payment.status.value,
                created_at=payment.created_at,
            )
        )

    total_pages = ceil(total / limit) if total > 0 else 0

    return AdminPaymentListResponse(
        items=items,
        page=page,
        limit=limit,
        total=total,
        total_pages=total_pages,
    )
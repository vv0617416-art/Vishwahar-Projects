from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.vehicle import Vehicle

from app.models.service_appointment import ServiceAppointment
from app.models.invoice import Invoice
from app.models.payment import Payment
from fastapi.responses import Response
from app.pdf.report_pdf import generate_report_pdf
router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)
@router.get("/summary")
def get_report(db: Session = Depends(get_db)):

    total_vehicles = db.query(Vehicle).count()

    total_services = db.query(ServiceAppointment).count()

    completed_services = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Completed")
        .count()
    )

    pending_services = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Pending")
        .count()
    )

    total_invoices = db.query(Invoice).count()

    total_payments = db.query(Payment).count()

    total_revenue = (
        db.query(func.sum(Payment.amount))
        .scalar()
    ) or 0

    return {
        "total_vehicles": total_vehicles,
        "total_services": total_services,
        "completed_services": completed_services,
        "pending_services": pending_services,
        "total_invoices": total_invoices,
        "total_payments": total_payments,
        "total_revenue": total_revenue
    }
@router.get("/pdf")
def download_report_pdf(db: Session = Depends(get_db)):

    report = {
        "total_vehicles": db.query(Vehicle).count(),

        "total_services": db.query(ServiceAppointment).count(),

        "completed_services": db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Completed")
        .count(),

        "pending_services": db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Pending")
        .count(),

        "total_invoices": db.query(Invoice).count(),

        "total_payments": db.query(Payment).count(),

        "total_revenue": db.query(func.sum(Payment.amount)).scalar() or 0,
    }

    pdf = generate_report_pdf(report)

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=garage_report.pdf"
        },
    )
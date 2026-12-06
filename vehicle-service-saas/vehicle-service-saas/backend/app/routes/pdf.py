from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.invoice import Invoice
from app.models.work_order import WorkOrder
from app.models.service_appointment import ServiceAppointment
from app.models.vehicle import Vehicle
from app.models.user import User

from app.pdf.invoice_pdf import generate_invoice_pdf
from app.pdf.workorder_pdf import generate_workorder_pdf
from app.pdf.service_report_pdf import generate_service_report_pdf
from app.pdf.service_history_pdf import generate_service_history_pdf

router = APIRouter(
    prefix="/pdf",
    tags=["PDF"],
)



@router.get("/invoice/{invoice_id}")
def download_invoice_pdf(
    invoice_id: int,
    db: Session = Depends(get_db),
):
    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found",
        )

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == invoice.work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found",
        )

    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == work_order.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    customer = db.query(User).filter(
        User.id == appointment.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    pdf = generate_invoice_pdf(
        invoice,
        work_order,
        vehicle,
        customer,
    )

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="invoice_{invoice.id}.pdf"'
        },
    )




@router.get("/workorder/{work_order_id}")
def download_workorder_pdf(
    work_order_id: int,
    db: Session = Depends(get_db),
):

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found",
        )

    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == work_order.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    customer = db.query(User).filter(
        User.id == appointment.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    pdf = generate_workorder_pdf(
        work_order,
        appointment,
        vehicle,
        customer,
    )

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="workorder_{work_order.id}.pdf"'
        },
    )




@router.get("/service-report/{work_order_id}")
def download_service_report_pdf(
    work_order_id: int,
    db: Session = Depends(get_db),
):

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found",
        )

    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == work_order.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    customer = db.query(User).filter(
        User.id == appointment.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    pdf = generate_service_report_pdf(
        vehicle,
        customer,
        appointment,
        work_order,
    )

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="service_report_{work_order.id}.pdf"'
        },
    )




@router.get("/service-history/{vehicle_id}")
def download_service_history_pdf(
    vehicle_id: int,
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    appointments = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.vehicle_id == vehicle_id)
        .all()
    )

    pdf = generate_service_history_pdf(vehicle, appointments)

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="service_history_{vehicle.vehicle_number}.pdf"'
        },
    )
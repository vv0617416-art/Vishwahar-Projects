from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.invoice import Invoice
from app.models.work_order import WorkOrder
from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceUpdate
)
from fastapi.responses import Response
from app.pdf.invoice_pdf import generate_invoice_pdf

from app.models.vehicle import Vehicle
from app.models.service_appointment import ServiceAppointment
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/invoices",
    tags=["Invoices"]
)


@router.post("/")
def create_invoice(
    invoice: InvoiceCreate,
    db: Session = Depends(get_db)
):

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == invoice.work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found"
        )

    new_invoice = Invoice(
        work_order_id=invoice.work_order_id,
        total_amount=invoice.total_amount,
        payment_status="Pending"
    )

    db.add(new_invoice)
    db.commit()
    db.refresh(new_invoice)

    return {
        "message": "Invoice created successfully",
        "id": new_invoice.id
    }


@router.get("/")
def get_all_invoices(
    db: Session = Depends(get_db)
):
    return db.query(Invoice).all()


# 🔹 dynamic route (/{invoice_id}) க்கு மேலே வைக்கணும்
@router.get("/my-invoices")
def get_my_invoices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    invoices = (
        db.query(
            Invoice.id,
            Invoice.total_amount,
            Invoice.payment_status,
            WorkOrder.status.label("work_order_status"),
            ServiceAppointment.service_type,
            ServiceAppointment.appointment_date,
        )
        .join(
            WorkOrder,
            Invoice.work_order_id == WorkOrder.id
        )
        .join(
            ServiceAppointment,
            WorkOrder.appointment_id == ServiceAppointment.id
        )
        .filter(
            ServiceAppointment.customer_id == current_user.id
        )
        .all()
    )

    return [
        {
            "id": invoice.id,
            "total_amount": invoice.total_amount,
            "payment_status": invoice.payment_status,
            "work_order_status": invoice.work_order_status,
            "service_type": invoice.service_type,
            "appointment_date": invoice.appointment_date,
        }
        for invoice in invoices
    ]


@router.get("/{invoice_id}")
def get_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    return invoice


@router.put("/{invoice_id}")
def update_invoice(
    invoice_id: int,
    updated_invoice: InvoiceUpdate,
    db: Session = Depends(get_db)
):

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    invoice.total_amount = updated_invoice.total_amount
    invoice.payment_status = updated_invoice.payment_status

    db.commit()
    db.refresh(invoice)

    return {
        "message": "Invoice updated successfully"
    }


@router.delete("/{invoice_id}")
def delete_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    db.delete(invoice)
    db.commit()

    return {
        "message": "Invoice deleted successfully"
    }


@router.get("/{invoice_id}/pdf")
def download_invoice_pdf(
    invoice_id: int,
    db: Session = Depends(get_db)
):
    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == invoice.work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found"
        )

    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == work_order.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == appointment.vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    customer = db.query(User).filter(
        User.id == vehicle.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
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
            "Content-Disposition": f'attachment; filename="invoice_{invoice.id}.pdf"'
        },
    )
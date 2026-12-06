from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.invoice import Invoice
from app.models.appointment import Appointment
from app.models.doctor_profile import DoctorProfile

from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceResponse
)

router = APIRouter(
    prefix="/invoices",
    tags=["Invoices"]
)
@router.post(
    "/generate",
    response_model=InvoiceResponse
)
def generate_invoice(
    invoice: InvoiceCreate,
    db: Session = Depends(get_db)
):

    appointment = db.query(
        Appointment
    ).filter(
        Appointment.id == invoice.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    doctor = db.query(
        DoctorProfile
    ).filter(
        DoctorProfile.id == appointment.doctor_id
    ).first()

    amount = doctor.consultation_fee

    new_invoice = Invoice(
        patient_id=appointment.patient_id,
        appointment_id=appointment.id,
        amount=amount,
        payment_status="pending"
    )

    db.add(new_invoice)

    db.commit()

    db.refresh(new_invoice)

    return new_invoice
@router.get(
    "/all",
    response_model=list[InvoiceResponse]
)
def get_invoices(
    db: Session = Depends(get_db)
):
    return db.query(
        Invoice
    ).all()
@router.put("/pay/{invoice_id}")
def pay_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    invoice = db.query(
        Invoice
    ).filter(
        Invoice.id == invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    invoice.payment_status = "paid"

    db.commit()

    return {
        "message": "Payment successful"
    }
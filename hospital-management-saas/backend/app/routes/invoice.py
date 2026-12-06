from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.invoice import Invoice
from app.models.patient import Patient
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceUpdate,
    InvoiceResponse
)

from app.core.deps import get_current_user

from app.utils.email import send_email_sync
from app.utils.pdf import generate_invoice_pdf

router = APIRouter(
    prefix="/invoices",
    tags=["Invoices"]
)


@router.post("/", response_model=InvoiceResponse)
def create_invoice(
    invoice: InvoiceCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Receptionist":
        raise HTTPException(
            status_code=403,
            detail="Only Receptionist can create invoices"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == invoice.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if invoice.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create invoice for another hospital"
        )

    patient = db.query(Patient).filter(
        Patient.id == invoice.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    if patient.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=400,
            detail="Patient does not belong to this hospital"
        )

    if invoice.total_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invoice amount must be greater than zero"
        )

    if not invoice.payment_status.strip():
        raise HTTPException(
            status_code=400,
            detail="Payment status is required"
        )

    new_invoice = Invoice(
        hospital_id=invoice.hospital_id,
        patient_id=invoice.patient_id,
        total_amount=invoice.total_amount,
        payment_status=invoice.payment_status
    )

    db.add(new_invoice)
    db.commit()
    db.refresh(new_invoice)

    background_tasks.add_task(
        send_email_sync,
        subject="Invoice Generated",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your invoice has been generated successfully.\n\n"
            f"Invoice Amount : ₹{invoice.total_amount}\n"
            f"Payment Status : {invoice.payment_status}\n\n"
            f"Thank you."
        )
    )

    return new_invoice

@router.get(
    "/my",
    response_model=list[InvoiceResponse]
)
def get_my_invoices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can view their invoices"
        )

    patient = db.query(Patient).filter(
        Patient.email == current_user.email
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    return db.query(Invoice).filter(
        Invoice.patient_id == patient.id,
        Invoice.hospital_id == current_user.hospital_id
    ).all()


@router.get("/", response_model=list[InvoiceResponse])
def get_invoices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view invoices"
        )

    return db.query(Invoice).filter(
        Invoice.hospital_id == current_user.hospital_id
    ).all()


@router.get("/{invoice_id}", response_model=InvoiceResponse)
def get_invoice(
    invoice_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view invoice"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.hospital_id == current_user.hospital_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    return invoice
@router.put("/{invoice_id}", response_model=InvoiceResponse)
def update_invoice(
    invoice_id: int,
    invoice: InvoiceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Receptionist":
        raise HTTPException(
            status_code=403,
            detail="Only Receptionist can update invoices"
        )

    db_invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.hospital_id == current_user.hospital_id
    ).first()

    if not db_invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    if invoice.total_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invoice amount must be greater than zero"
        )

    if not invoice.payment_status.strip():
        raise HTTPException(
            status_code=400,
            detail="Payment status is required"
        )

    db_invoice.total_amount = invoice.total_amount
    db_invoice.payment_status = invoice.payment_status

    db.commit()
    db.refresh(db_invoice)

    return db_invoice


@router.delete("/{invoice_id}")
def delete_invoice(
    invoice_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Receptionist":
        raise HTTPException(
            status_code=403,
            detail="Only Receptionist can delete invoices"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.hospital_id == current_user.hospital_id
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
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to download invoice"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.hospital_id == current_user.hospital_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    patient = db.query(Patient).filter(
        Patient.id == invoice.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    if patient.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Patient does not belong to your hospital"
        )

    pdf = generate_invoice_pdf(
        invoice,
        patient
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=invoice_{invoice.id}.pdf"
        }
    )
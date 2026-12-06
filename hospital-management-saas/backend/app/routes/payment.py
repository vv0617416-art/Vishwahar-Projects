import stripe

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.core.config import STRIPE_SECRET_KEY
from app.core.deps import get_current_user

from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.patient import Patient
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentStatusResponse
)

from app.utils.email import send_email_sync

stripe.api_key = STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)




@router.post(
    "/create-payment-intent",
    response_model=PaymentResponse
)
def create_payment(
    payment: PaymentCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can make payments"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == payment.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if payment.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot make payment for another hospital"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    if invoice.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Invoice does not belong to your hospital"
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

    if payment.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Payment amount must be greater than zero"
        )

    if payment.amount != invoice.total_amount:
        raise HTTPException(
            status_code=400,
            detail="Payment amount must match invoice amount"
        )

    existing_payment = db.query(Payment).filter(
        Payment.invoice_id == payment.invoice_id,
        Payment.payment_status == "Paid"
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="Invoice already paid"
        )

    existing_pending = db.query(Payment).filter(
        Payment.invoice_id == payment.invoice_id,
        Payment.payment_status == "Pending"
    ).first()

    if existing_pending:
        return {
            "id": existing_pending.id,
            "client_secret": "",
            "payment_intent_id": existing_pending.payment_intent_id
        }

    payment_intent = stripe.PaymentIntent.create(
        amount=int(payment.amount * 100),
        currency="inr"
    )

    new_payment = Payment(
        hospital_id=payment.hospital_id,
        invoice_id=payment.invoice_id,
        amount=payment.amount,
        payment_intent_id=payment_intent.id,
        payment_status="Pending"
    )

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return {
        "id": new_payment.id,
        "client_secret": payment_intent.client_secret,
        "payment_intent_id": payment_intent.id
    }


@router.get(
    "/my",
    response_model=list[PaymentStatusResponse]
)
def get_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can view their payments"
        )

    patient = db.query(Patient).filter(
        Patient.email == current_user.email
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    invoice_ids = db.query(Invoice.id).filter(
        Invoice.patient_id == patient.id,
        Invoice.hospital_id == current_user.hospital_id
    ).all()

    invoice_ids = [invoice.id for invoice in invoice_ids]

    return db.query(Payment).filter(
        Payment.invoice_id.in_(invoice_ids),
        Payment.hospital_id == current_user.hospital_id
    ).all()




@router.get(
    "/",
    response_model=list[PaymentStatusResponse]
)
def get_payments(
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
            detail="Not authorized to view payments"
        )

    return db.query(Payment).filter(
        Payment.hospital_id == current_user.hospital_id
    ).all()




@router.get(
    "/{payment_id}",
    response_model=PaymentStatusResponse
)
def get_payment(
    payment_id: int,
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
            detail="Not authorized to view payment"
        )

    payment = db.query(Payment).filter(
        Payment.id == payment_id,
        Payment.hospital_id == current_user.hospital_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    return payment




@router.post("/confirm/{payment_id}")
def confirm_payment(
    payment_id: int,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can confirm payments"
        )

    payment = db.query(Payment).filter(
        Payment.id == payment_id,
        Payment.hospital_id == current_user.hospital_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    if payment.payment_status == "Paid":
        raise HTTPException(
            status_code=400,
            detail="Payment already confirmed"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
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



    payment.payment_status = "Paid"
    invoice.payment_status = "Paid"

    db.commit()
    db.refresh(payment)

    background_tasks.add_task(
        send_email_sync,
        subject="Payment Successful",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your payment has been completed successfully.\n\n"
            f"Amount Paid : ₹{payment.amount}\n"
            f"Payment Status : Paid\n\n"
            f"Thank you."
        )
    )

    return {
        "message": "Payment Successful"
    }
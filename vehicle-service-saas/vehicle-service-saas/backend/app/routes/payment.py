from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.payment import Payment
from app.models.invoice import Invoice
from fastapi.responses import Response

from app.pdf.payment_receipt_pdf import (
    generate_payment_receipt_pdf,
)

import stripe


from app.core.config import settings
from app.schemas.payment import (
    PaymentCreate,
    PaymentUpdate,
    PaymentIntentCreate,
    PaymentConfirm,
)
stripe.api_key = settings.STRIPE_SECRET_KEY

from app.models.vehicle import Vehicle
from app.models.user import User
from app.models.work_order import WorkOrder
from app.models.service_appointment import ServiceAppointment
from app.core.deps import get_current_user

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


@router.post("/")
def create_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db)
):

    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    
    existing_payment = db.query(Payment).filter(
        Payment.invoice_id == payment.invoice_id
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="Payment already exists for this invoice"
        )

    new_payment = Payment(
        invoice_id=payment.invoice_id,
        stripe_payment_id=None,
        amount=payment.amount,
        status="Pending"
    )

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return {
        "message": "Payment created successfully",
        "id": new_payment.id
    }


@router.get("/")
def get_all_payments(
    db: Session = Depends(get_db)
):
    return db.query(Payment).all()



@router.post("/create-intent")
def create_payment_intent(
    payment: PaymentIntentCreate,
    db: Session = Depends(get_db)
):
    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    if invoice.payment_status == "Paid":
        raise HTTPException(
            status_code=400,
            detail="Invoice already paid"
        )

    intent = stripe.PaymentIntent.create(
        amount=int(invoice.total_amount * 100),
        currency="inr",
        metadata={
            "invoice_id": invoice.id
        }
    )

    return {
        "client_secret": intent.client_secret,
        "payment_intent_id": intent.id
    }


# 🔹 dynamic route (/{payment_id}) க்கு மேலே வைக்கணும்
@router.get("/my-payments")
def get_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    payments = (
        db.query(
            Payment.id,
            Payment.amount,
            Payment.status,
            Payment.stripe_payment_id,
            Invoice.id.label("invoice_id"),
            Invoice.payment_status,
            ServiceAppointment.service_type,
            ServiceAppointment.appointment_date,
        )
        .join(
            Invoice,
            Payment.invoice_id == Invoice.id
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
            "id": payment.id,
            "invoice_id": payment.invoice_id,
            "stripe_payment_id": payment.stripe_payment_id,
            "amount": payment.amount,
            "status": payment.status,
            "payment_status": payment.payment_status,
            "service_type": payment.service_type,
            "appointment_date": payment.appointment_date,
        }
        for payment in payments
    ]


@router.get("/{payment_id}")
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db)
):

    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    return payment


@router.put("/{payment_id}")
def update_payment(
    payment_id: int,
    updated_payment: PaymentUpdate,
    db: Session = Depends(get_db)
):

    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    payment.stripe_payment_id = updated_payment.stripe_payment_id
    payment.amount = updated_payment.amount
    payment.status = updated_payment.status

    # 🔹 Invoice status sync
    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if invoice:
        invoice.payment_status = updated_payment.status

    db.commit()
    db.refresh(payment)

    return {
        "message": "Payment updated successfully"
    }


@router.delete("/{payment_id}")
def delete_payment(
    payment_id: int,
    db: Session = Depends(get_db)
):

    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    db.delete(payment)
    db.commit()

    return {
        "message": "Payment deleted successfully"
    }


@router.get("/{payment_id}/receipt")
def download_payment_receipt(
    payment_id: int,
    db: Session = Depends(get_db)
):
    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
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

    pdf = generate_payment_receipt_pdf(
        payment,
        invoice,
        customer,
        vehicle,
    )

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="payment_receipt_{payment.id}.pdf"'
        },
    )


@router.post("/confirm")
def confirm_payment(
    payment: PaymentConfirm,
    db: Session = Depends(get_db)
):
    invoice = db.query(Invoice).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    existing_payment = db.query(Payment).filter(
        Payment.invoice_id == payment.invoice_id
    ).first()

    if existing_payment:
        # Existing Pending payment-ஐ Paid ஆக update பண்ணு
        existing_payment.stripe_payment_id = payment.payment_intent_id
        existing_payment.amount = invoice.total_amount
        existing_payment.status = "Paid"

        invoice.payment_status = "Paid"

        db.commit()
        db.refresh(existing_payment)

        return {
            "message": "Payment successful",
            "payment_id": existing_payment.id
        }

    # Payment record இல்லையெனில் புதுசா create பண்ணு
    new_payment = Payment(
        invoice_id=payment.invoice_id,
        stripe_payment_id=payment.payment_intent_id,
        amount=invoice.total_amount,
        status="Paid"
    )

    db.add(new_payment)

    invoice.payment_status = "Paid"

    db.commit()
    db.refresh(new_payment)

    return {
        "message": "Payment successful",
        "payment_id": new_payment.id
    }
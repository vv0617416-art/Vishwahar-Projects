from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.invoice import Invoice
from app.models.payment import Payment

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    CheckoutRequest
)

from app.services.stripe_service import create_checkout_session


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


@router.post(
    "/pay",
    response_model=PaymentResponse
)
def pay_invoice(
    payment: PaymentCreate,
    db: Session = Depends(get_db)
):

    invoice = db.query(
        Invoice
    ).filter(
        Invoice.id == payment.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    if invoice.payment_status == "paid":
        raise HTTPException(
            status_code=400,
            detail="Invoice already paid"
        )

    new_payment = Payment(
        invoice_id=invoice.id,
        amount=invoice.amount,
        payment_type=payment.payment_type,
        status="paid",
        reference_id=f"PAY-{invoice.id}"
    )

    invoice.payment_status = "paid"

    db.add(new_payment)

    db.commit()

    db.refresh(new_payment)

    return new_payment


@router.get(
    "/all",
    response_model=list[PaymentResponse]
)
def get_payments(
    db: Session = Depends(get_db)
):
    return db.query(
        Payment
    ).all()


@router.post("/checkout")
def checkout(
    data: CheckoutRequest,
    db: Session = Depends(get_db)
):

    invoice = db.query(
        Invoice
    ).filter(
        Invoice.id == data.invoice_id
    ).first()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    url = create_checkout_session(
        invoice.id,
        float(invoice.amount)
    )

    return {
        "checkout_url": url
    }
from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

import stripe

from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.config import settings

from app.models.invoice import Invoice

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)

stripe.api_key = settings.STRIPE_SECRET_KEY


@router.post("/checkout/{invoice_id}")
def create_checkout_session(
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

    if invoice.status == "paid":
        raise HTTPException(
            status_code=400,
            detail="Invoice already paid"
        )

    session = stripe.checkout.Session.create(

        payment_method_types=["card"],

        line_items=[
            {
                "price_data": {
                    "currency": "usd",
                    "product_data": {
                        "name": f"Invoice #{invoice.id}"
                    },
                    "unit_amount": invoice.amount * 100
                },
                "quantity": 1
            }
        ],

        mode="payment",

        success_url=f"http://localhost:5173/payment-success?invoice_id={invoice.id}",

        cancel_url="http://localhost:5173/payment-cancel",

        metadata={
            "invoice_id": str(invoice.id)
        }
    )

    return {
        "invoice_id": invoice.id,
        "amount": invoice.amount,
        "checkout_url": session.url
    }


@router.put("/success/{invoice_id}")
def mark_invoice_paid(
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

    invoice.status = "paid"

    db.commit()
    db.refresh(invoice)

    return {
        "message": "Invoice Paid",
        "invoice_id": invoice.id,
        "status": invoice.status
    }
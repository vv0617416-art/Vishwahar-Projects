from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.auth import get_current_user

from app.models.invoice import Invoice
from app.models.case import Case
from app.models.user import User

from app.schemas.invoice import InvoiceCreate

from app.services.email_service import send_email

router = APIRouter(
    prefix="/invoices",
    tags=["Invoices"]
)


@router.post("/")
def create_invoice(
    payload: InvoiceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "lawyer":
        raise HTTPException(
            status_code=403,
            detail="Only lawyers can generate invoices"
        )

    case = db.query(
        Case
    ).filter(
        Case.id == payload.case_id
    ).first()

    if not case:
        raise HTTPException(
            status_code=404,
            detail="Case not found"
        )

    invoice = Invoice(
        case_id=payload.case_id,
        amount=payload.amount,
        status="pending"
    )

    db.add(invoice)
    db.commit()
    db.refresh(invoice)

    client = db.query(User).filter(
        User.id == case.client_id
    ).first()

    # Email Notification
    try:
        if client:
            send_email(
                client.email,
                "Invoice Generated",
                f"""
A new invoice has been generated for your case.

Invoice ID: {invoice.id}
Case ID: {case.id}
Amount: {invoice.amount}

Please complete the payment to continue the legal process.
                """
            )
    except Exception as e:
        print("Email Error:", e)

    return invoice


@router.get("/my")
def my_invoices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    invoices = (
        db.query(Invoice)
        .join(Case, Invoice.case_id == Case.id)
        .filter(
            Case.client_id == current_user.id
        )
        .all()
    )

    return invoices


@router.get("/lawyer")
def lawyer_invoices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    invoices = (
        db.query(Invoice)
        .join(Case, Invoice.case_id == Case.id)
        .filter(
            Case.lawyer_id == current_user.id
        )
        .all()
    )

    return invoices
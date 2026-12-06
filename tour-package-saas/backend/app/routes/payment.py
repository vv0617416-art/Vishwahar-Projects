from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse
)
from app.services.payment_service import (
    create_payment,
    get_payment_by_booking,
    update_payment_success
)
from app.core.dependencies import get_current_customer
from app.models.user import User

router = APIRouter()


@router.post(
    "/create",
    status_code=status.HTTP_201_CREATED
)
def make_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    checkout = create_payment(
        booking_id=payment.booking_id,
        db=db
    )

    print("Checkout Response:", checkout)

    if checkout is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    return checkout


@router.put(
    "/success/{session_id}",
    response_model=PaymentResponse
)
def payment_success(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    print("Session ID:", session_id)

    payment = update_payment_success(
        session_id=session_id,
        db=db
    )

    if payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )

    print("Payment Updated:", payment.id)

    return payment


@router.get(
    "/{booking_id}",
    response_model=PaymentResponse
)
def get_payment(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    payment = get_payment_by_booking(
        booking_id=booking_id,
        db=db
    )

    if payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )

    return payment
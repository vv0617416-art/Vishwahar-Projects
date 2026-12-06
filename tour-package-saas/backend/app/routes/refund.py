from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.refund import (
    RefundCreate,
    RefundResponse
)
from app.services.refund_service import (
    create_refund,
    get_refund_by_booking,
    complete_refund
)
from app.core.dependencies import (
    get_current_customer,
    get_current_admin
)
from app.models.user import User

router = APIRouter()
@router.post(
    "/create",
    response_model=RefundResponse,
    status_code=status.HTTP_201_CREATED
)
def request_refund(
    refund: RefundCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    new_refund = create_refund(
        booking_id=refund.booking_id,
        refund_amount=refund.refund_amount,
        db=db
    )

    if new_refund is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    if new_refund == "PAYMENT_NOT_FOUND":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment not found"
        )

    return new_refund
@router.get(
    "/{booking_id}",
    response_model=RefundResponse
)
def get_refund(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    refund = get_refund_by_booking(
        booking_id,
        db
    )

    if refund is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Refund not found"
        )

    return refund
@router.put(
    "/{refund_id}/complete",
    response_model=RefundResponse
)
def complete_refund_request(
    refund_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    refund = complete_refund(
        refund_id,
        db
    )

    if refund is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Refund not found"
        )

    return refund
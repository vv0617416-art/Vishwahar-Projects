import httpx

from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Header
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import require_role

from app.models.payment import Payment, PaymentStatus
from app.schemas.payment import PaymentCreate, PaymentResponse


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


# Create Payment - Customer only
@router.post(
    "/",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_payment(
    payment_data: PaymentCreate,
    current_user: dict = Depends(require_role("Customer")),
    db: Session = Depends(get_db)
):

    # Get booking details from Booking Service
    async with httpx.AsyncClient(timeout=10.0) as client:

        try:
            booking_response = await client.get(
                f"{settings.BOOKING_SERVICE_URL}/bookings/internal/bookings/{payment_data.booking_id}",
                headers={
                    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                }
            )

        except httpx.RequestError:
            raise HTTPException(
                status_code=503,
                detail="Booking service is unavailable"
            )

    if booking_response.status_code != 200:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    booking = booking_response.json()

    # Verify booking ownership
    if booking["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot pay for another customer's booking"
        )

    # Check booking status
    if booking["status"] != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Booking is not in Pending status"
        )

    # Create Payment
    payment = Payment(
        booking_id=booking["id"],
        user_id=current_user["user_id"],
        amount=Decimal(booking["total_amount"]),
        payment_method=payment_data.payment_method,
        status=PaymentStatus.Pending
    )

    try:
        db.add(payment)
        db.commit()
        db.refresh(payment)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Payment already exists for this booking"
        )

    # Process simulated payment
    if payment_data.simulate_success:

        endpoint = (
            f"{settings.BOOKING_SERVICE_URL}"
            f"/bookings/internal/bookings/{payment_data.booking_id}/confirm"
        )

    else:

        endpoint = (
            f"{settings.BOOKING_SERVICE_URL}"
            f"/bookings/internal/bookings/{payment_data.booking_id}/cancel"
        )

    async with httpx.AsyncClient(timeout=10.0) as client:

        try:
            booking_update_response = await client.post(
                endpoint,
                headers={
                    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                }
            )

        except httpx.RequestError:
            raise HTTPException(
                status_code=503,
                detail="Unable to update booking status"
            )

    if booking_update_response.status_code != 200:
        raise HTTPException(
            status_code=400,
            detail=booking_update_response.json().get(
                "detail",
                "Booking status update failed"
            )
        )

    # Update Payment Status
    if payment_data.simulate_success:
        payment.status = PaymentStatus.Success
    else:
        payment.status = PaymentStatus.Failed

    db.commit()
    db.refresh(payment)

    return payment


# Admin API - Get All Payments
@router.get(
    "/",
    response_model=list[PaymentResponse]
)
def get_all_payments(
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    return (
        db.query(Payment)
        .order_by(Payment.created_at.desc())
        .all()
    )


# Get My Payments - Customer only
@router.get(
    "/my",
    response_model=list[PaymentResponse]
)
def get_my_payments(
    current_user: dict = Depends(require_role("Customer")),
    db: Session = Depends(get_db)
):

    return (
        db.query(Payment)
        .filter(
            Payment.user_id == current_user["user_id"]
        )
        .order_by(Payment.created_at.desc())
        .all()
    )


# Get Payment Details - Customer only
@router.get(
    "/{payment_id}",
    response_model=PaymentResponse
)
def get_payment(
    payment_id: int,
    current_user: dict = Depends(require_role("Customer")),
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

    if payment.user_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot access another customer's payment"
        )

    return payment


# Internal Analytics Summary
@router.get("/internal/summary")
def get_payment_summary(
    x_internal_token: str = Header(...),
    db: Session = Depends(get_db)
):

    if x_internal_token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            status_code=401,
            detail="Invalid internal service token"
        )

    total_revenue = db.query(
        func.coalesce(
            func.sum(Payment.amount),
            0
        )
    ).filter(
        Payment.status == PaymentStatus.Success
    ).scalar()

    return {
        "total_revenue": total_revenue
    }
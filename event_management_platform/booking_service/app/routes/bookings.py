import uuid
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
from sqlalchemy.exc import SQLAlchemyError

from app.core.database import get_db, SessionLocal
from app.core.config import settings
from app.core.dependencies import get_current_user, require_role

from app.models.booking import Booking, BookingStatus
from app.schemas.booking import BookingCreate, BookingResponse


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


# Internal Service Token Validation
def verify_internal_token(token: str):
    if token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            status_code=401,
            detail="Invalid internal service token"
        )


# Send Notification
async def send_booking_notification(
    user_id: int,
    booking_id: int,
    notification_type: str
):
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:

            user_response = await client.get(
                f"{settings.AUTH_SERVICE_URL}/auth/internal/users/{user_id}",
                headers={
                    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                }
            )

            user_response.raise_for_status()

            user = user_response.json()
            recipient_email = user["email"]

            if notification_type == "BookingConfirmed":
                subject = "Booking Confirmed"
                message = (
                    f"Hello {user['name']},\n\n"
                    f"Your booking #{booking_id} has been confirmed "
                    "successfully.\n"
                    "Thank you for booking with us!"
                )
            else:
                subject = "Booking Cancelled"
                message = (
                    f"Hello {user['name']},\n\n"
                    f"Your booking #{booking_id} has been cancelled.\n"
                    "Please contact support if you need assistance."
                )

            notification_response = await client.post(
                f"{settings.NOTIFICATION_SERVICE_URL}/notifications/",
                json={
                    "user_id": user_id,
                    "booking_id": booking_id,
                    "recipient_email": recipient_email,
                    "subject": subject,
                    "message": message,
                    "notification_type": notification_type
                },
                headers={
                    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                }
            )

            notification_response.raise_for_status()

    except Exception as e:
        print(f"Notification failed: {e}")


# Create Booking - Customer only
@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_booking(
    booking_data: BookingCreate,
    current_user: dict = Depends(require_role("Customer")),
    db: Session = Depends(get_db)
):
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            response = await client.post(
                f"{settings.EVENT_SERVICE_URL}/events/{booking_data.event_id}/reserve",
                params={"quantity": booking_data.quantity},
                headers={
                    "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                }
            )
        except httpx.RequestError:
            raise HTTPException(
                status_code=503,
                detail="Event service is unavailable"
            )

    if response.status_code != 200:
        raise HTTPException(
            status_code=400,
            detail=response.json().get(
                "detail",
                "Unable to reserve tickets"
            )
        )

    # Get Event Details
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            event_response = await client.get(
                f"{settings.EVENT_SERVICE_URL}/events/{booking_data.event_id}"
            )
        except httpx.RequestError:
            async with httpx.AsyncClient(timeout=10.0) as release_client:
                try:
                    await release_client.post(
                        f"{settings.EVENT_SERVICE_URL}/events/{booking_data.event_id}/release",
                        params={"quantity": booking_data.quantity},
                        headers={
                            "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                        }
                    )
                except httpx.RequestError:
                    pass

            raise HTTPException(
                status_code=503,
                detail="Unable to fetch event details"
            )

    if event_response.status_code != 200:
        async with httpx.AsyncClient(timeout=10.0) as release_client:
            try:
                await release_client.post(
                    f"{settings.EVENT_SERVICE_URL}/events/{booking_data.event_id}/release",
                    params={"quantity": booking_data.quantity},
                    headers={
                        "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                    }
                )
            except httpx.RequestError:
                pass

        raise HTTPException(
            status_code=400,
            detail="Unable to fetch event details"
        )

    event = event_response.json()

    total_amount = (
        Decimal(str(event["ticket_price"])) * booking_data.quantity
    )

    # Create Pending Booking
    booking = Booking(
        booking_reference=str(uuid.uuid4()),
        user_id=current_user["user_id"],
        event_id=booking_data.event_id,
        quantity=booking_data.quantity,
        total_amount=total_amount,
        status=BookingStatus.PENDING
    )

    try:
        db.add(booking)
        db.commit()
        db.refresh(booking)

    except SQLAlchemyError:
        db.rollback()

        async with httpx.AsyncClient(timeout=10.0) as release_client:
            try:
                await release_client.post(
                    f"{settings.EVENT_SERVICE_URL}/events/{booking_data.event_id}/release",
                    params={"quantity": booking_data.quantity},
                    headers={
                        "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                    }
                )
            except httpx.RequestError:
                pass

        raise HTTPException(
            status_code=500,
            detail="Booking creation failed"
        )

    return booking


# Admin API - Get All Bookings
@router.get(
    "/",
    response_model=list[BookingResponse]
)
def get_all_bookings(
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    return (
        db.query(Booking)
        .order_by(Booking.created_at.desc())
        .all()
    )


# Internal API - Get Booking Details
@router.get("/internal/bookings/{booking_id}")
def get_booking_internal(
    booking_id: int,
    x_internal_token: str = Header(...)
):
    verify_internal_token(x_internal_token)

    db = SessionLocal()

    try:
        booking = db.query(Booking).filter(
            Booking.id == booking_id
        ).first()

        if not booking:
            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        return {
            "id": booking.id,
            "user_id": booking.user_id,
            "event_id": booking.event_id,
            "quantity": booking.quantity,
            "total_amount": str(booking.total_amount),
            "status": booking.status.value
        }

    finally:
        db.close()


# Internal API - Confirm Booking
@router.post("/internal/bookings/{booking_id}/confirm")
async def confirm_booking_internal(
    booking_id: int,
    x_internal_token: str = Header(...)
):
    verify_internal_token(x_internal_token)

    db = SessionLocal()

    try:
        booking = (
            db.query(Booking)
            .filter(Booking.id == booking_id)
            .with_for_update()
            .first()
        )

        if not booking:
            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        if booking.status != BookingStatus.PENDING:
            raise HTTPException(
                status_code=400,
                detail="Booking is not in Pending status"
            )

        booking.status = BookingStatus.CONFIRMED

        db.commit()
        db.refresh(booking)

        await send_booking_notification(
            user_id=booking.user_id,
            booking_id=booking.id,
            notification_type="BookingConfirmed"
        )

        return {
            "message": "Booking confirmed successfully",
            "booking_id": booking.id,
            "status": booking.status.value
        }

    finally:
        db.close()


# Get My Bookings - Customer only
@router.get(
    "/my",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    current_user: dict = Depends(require_role("Customer")),
    db: Session = Depends(get_db)
):
    return (
        db.query(Booking)
        .filter(Booking.user_id == current_user["user_id"])
        .order_by(Booking.created_at.desc())
        .all()
    )


# Get Booking Details
@router.get(
    "/{booking_id}",
    response_model=BookingResponse
)
def get_booking(
    booking_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if (
        current_user["role"] == "Customer"
        and booking.user_id != current_user["user_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access another customer's booking"
        )

    return booking


# Internal API - Cancel Booking
@router.post("/internal/bookings/{booking_id}/cancel")
async def cancel_booking_internal(
    booking_id: int,
    x_internal_token: str = Header(...)
):
    verify_internal_token(x_internal_token)

    db = SessionLocal()

    try:
        booking = (
            db.query(Booking)
            .filter(Booking.id == booking_id)
            .with_for_update()
            .first()
        )

        if not booking:
            raise HTTPException(
                status_code=404,
                detail="Booking not found"
            )

        if booking.status != BookingStatus.PENDING:
            raise HTTPException(
                status_code=400,
                detail="Booking is not in Pending status"
            )

        # Release Reserved Tickets
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.post(
                    f"{settings.EVENT_SERVICE_URL}/events/{booking.event_id}/release",
                    params={"quantity": booking.quantity},
                    headers={
                        "X-Internal-Token": settings.INTERNAL_SERVICE_TOKEN
                    }
                )
            except httpx.RequestError:
                raise HTTPException(
                    status_code=503,
                    detail="Event service is unavailable"
                )

        if response.status_code != 200:
            raise HTTPException(
                status_code=400,
                detail="Unable to release reserved tickets"
            )

        booking.status = BookingStatus.CANCELLED

        db.commit()
        db.refresh(booking)

        await send_booking_notification(
            user_id=booking.user_id,
            booking_id=booking.id,
            notification_type="BookingCancelled"
        )

        return {
            "message": "Booking cancelled successfully",
            "booking_id": booking.id,
            "status": booking.status.value
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# Internal API - Analytics Summary
@router.get("/internal/summary")
def get_booking_summary(
    x_internal_token: str = Header(...),
    db: Session = Depends(get_db)
):
    verify_internal_token(x_internal_token)

    total_bookings = db.query(Booking).count()

    pending_bookings = db.query(Booking).filter(
        Booking.status == BookingStatus.PENDING
    ).count()

    confirmed_bookings = db.query(Booking).filter(
        Booking.status == BookingStatus.CONFIRMED
    ).count()

    cancelled_bookings = db.query(Booking).filter(
        Booking.status == BookingStatus.CANCELLED
    ).count()

    return {
        "total_bookings": total_bookings,
        "pending_bookings": pending_bookings,
        "confirmed_bookings": confirmed_bookings,
        "cancelled_bookings": cancelled_bookings
    }
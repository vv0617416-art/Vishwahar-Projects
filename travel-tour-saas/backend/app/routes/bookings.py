from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.models.booking import Booking
from app.models.customer import Customer
from app.models.tour_package import TourPackage
from app.models.user import User
from app.models.payment import Payment

from app.schemas.booking import (
    BookingCreate,
    BookingResponse,
    BookingCancelRequest
)

from app.core.deps import require_role

import stripe

from app.core.config import settings

from app.services.email_service import (
    send_cancellation_email
)


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)




class BookingStatusUpdate(BaseModel):
    status: str




@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "customer",
            "travel_agent",
            "agency_admin"
        )
    )
):
    # Get customer
    customer = db.query(Customer).filter(
        Customer.id == booking_data.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    # Organization isolation
    if (
        current_user.role != "customer"
        and customer.organization_id != current_user.organization_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customer belongs to another organization"
        )

    # Customer can only create booking for own profile
    if current_user.role == "customer":
        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only book for yourself"
            )

    # Lock tour row during booking
    tour = db.query(TourPackage).filter(
        TourPackage.id == booking_data.tour_package_id
    ).with_for_update().first()

    if not tour:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tour not found"
        )

    # Organization isolation for agency users
    if current_user.role != "customer":
        if tour.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Tour belongs to another organization"
            )

    # Tour must be published
    if tour.status != "Published":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tour is not available for booking"
        )

    # Validate number of travelers
    if booking_data.number_of_people <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Number of people must be greater than zero"
        )

    # Capacity check
    if booking_data.number_of_people > tour.available_slots:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough available slots"
        )

    # Calculate amounts
    total_amount = (
        tour.price * booking_data.number_of_people
    )

    paid_amount = 0.0
    remaining_amount = total_amount

    # Create booking
    booking = Booking(
        customer_id=booking_data.customer_id,
        tour_package_id=booking_data.tour_package_id,
        number_of_people=booking_data.number_of_people,
        total_amount=total_amount,
        paid_amount=paid_amount,
        remaining_amount=remaining_amount,
        booking_status="Pending"
    )

    # Reduce available slots
    tour.available_slots -= booking_data.number_of_people

    # Fully booked status
    if tour.available_slots == 0:
        tour.status = "Fully Booked"

    db.add(booking)
    db.commit()
    db.refresh(booking)

    return booking




@router.get(
    "/",
    response_model=list[BookingResponse]
)
def get_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "super_admin",
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    # Super Admin can view all bookings
    if current_user.role == "super_admin":
        return db.query(Booking).all()

    # Customer sees only own bookings
    if current_user.role == "customer":

        customer = db.query(Customer).filter(
            Customer.user_id == current_user.id
        ).first()

        if not customer:
            return []

        return db.query(Booking).filter(
            Booking.customer_id == customer.id
        ).all()

    # Agency users see only their organization's bookings
    return (
        db.query(Booking)
        .join(
            Customer,
            Booking.customer_id == Customer.id
        )
        .filter(
            Customer.organization_id ==
            current_user.organization_id
        )
        .all()
    )



@router.get(
    "/{booking_id}",
    response_model=BookingResponse
)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "super_admin",
            "agency_admin",
            "travel_agent",
            "customer"
        )
    )
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Super Admin
    if current_user.role == "super_admin":
        return booking

    customer = db.query(Customer).filter(
        Customer.id == booking.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    # Customer can only access own booking
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only access your own bookings"
            )

        return booking

    # Agency users
    if customer.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Booking belongs to another organization"
        )

    return booking




@router.patch(
    "/{booking_id}/status"
)
def update_booking_status(
    booking_id: int,
    data: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("travel_agent")
    )
):
    # Get booking
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Get customer
    customer = db.query(Customer).filter(
        Customer.id == booking.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    # Organization isolation
    if customer.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Booking belongs to another organization"
        )

    # Allowed statuses
    allowed_statuses = [
        "Pending",
        "Confirmed",
        "Completed",
        "Cancelled"
    ]

    if data.status not in allowed_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Status must be one of: "
                + ", ".join(allowed_statuses)
            )
        )

    # Prevent changing an already cancelled booking
    if booking.booking_status == "Cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cancelled booking status cannot be changed"
        )

    # Update status
    booking.booking_status = data.status

    db.commit()
    db.refresh(booking)

    return {
        "message": "Booking status updated successfully",
        "booking_id": booking.id,
        "status": booking.booking_status
    }




@router.post(
    "/{booking_id}/cancel"
)
def cancel_booking(
    booking_id: int,
    cancel_data: BookingCancelRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "customer",
            "travel_agent",
            "agency_admin"
        )
    )
):
    # Get booking
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Get customer
    customer = db.query(Customer).filter(
        Customer.id == booking.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    # Customer can cancel only own booking
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only cancel your own booking"
            )

    # Agency users can cancel only their organization's booking
    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Booking belongs to another organization"
            )

    # Already cancelled
    if booking.booking_status == "Cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Booking is already cancelled"
        )

    # Stripe configuration
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe is not configured"
        )

    stripe.api_key = settings.STRIPE_SECRET_KEY

    # Get paid payments
    payments = (
        db.query(Payment)
        .filter(
            Payment.booking_id == booking.id,
            Payment.status == "Paid"
        )
        .all()
    )

    refund_amount = 0.0

    # Refund successful payments
    for payment in payments:

        if payment.stripe_payment_id:

            try:

                stripe.Refund.create(
                    payment_intent=payment.stripe_payment_id
                )

                payment.status = "Refunded"

                refund_amount += payment.amount

            except stripe.error.StripeError as e:

                db.rollback()

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Stripe refund failed: {str(e)}"
                )

    # Get tour
    tour = db.query(TourPackage).filter(
        TourPackage.id == booking.tour_package_id
    ).first()

    # Restore available slots
    if tour:

        tour.available_slots += booking.number_of_people

        if tour.status == "Fully Booked":
            tour.status = "Published"

    # Update booking
    booking.booking_status = "Cancelled"
    booking.remaining_amount = 0.0

    db.commit()

    # Get customer email
    customer_user = db.query(User).filter(
        User.id == customer.user_id
    ).first()

    # Send cancellation/refund email
    if customer_user:

        send_cancellation_email(
            to_email=customer_user.email,
            booking_id=booking.id,
            refund_amount=refund_amount
        )

    return {
        "message": "Booking cancelled successfully",
        "booking_id": booking.id,
        "refund_amount": refund_amount,
        "reason": cancel_data.reason
    }
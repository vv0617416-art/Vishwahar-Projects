from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.tour_package import TourPackage
from app.models.customer import Customer
from app.core.deps import get_current_user


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)



def check_admin(current_user: User):
    if current_user.role not in [
        "super_admin",
        "agency_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )




@router.get("/booking-statistics")
def booking_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    query = db.query(
        Booking.booking_status,
        func.count(Booking.id).label("booking_count")
    )

    # Agency Admin → only own organization's bookings
    if current_user.role == "agency_admin":
        query = (
            query
            .join(
                Customer,
                Booking.customer_id == Customer.id
            )
            .filter(
                Customer.organization_id ==
                current_user.organization_id
            )
        )

    results = query.group_by(
        Booking.booking_status
    ).all()

    return [
        {
            "status": booking_status,
            "booking_count": count
        }
        for booking_status, count in results
    ]




@router.get("/tour-statistics")
def tour_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    query = db.query(
        TourPackage.status,
        func.count(TourPackage.id).label("tour_count")
    )

    # Agency Admin → only own organization's tours
    if current_user.role == "agency_admin":
        query = query.filter(
            TourPackage.organization_id ==
            current_user.organization_id
        )

    results = query.group_by(
        TourPackage.status
    ).all()

    return [
        {
            "status": tour_status,
            "tour_count": count
        }
        for tour_status, count in results
    ]



@router.get("/payment-statistics")
def payment_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    query = db.query(
        Payment.status,
        func.sum(Payment.amount).label("total_amount")
    ).join(
        Booking,
        Booking.id == Payment.booking_id
    )

    # Agency Admin → only own organization's payments
    if current_user.role == "agency_admin":
        query = (
            query
            .join(
                Customer,
                Booking.customer_id == Customer.id
            )
            .filter(
                Customer.organization_id ==
                current_user.organization_id
            )
        )

    results = query.group_by(
        Payment.status
    ).all()

    return [
        {
            "status": payment_status,
            "total_amount": total_amount or 0
        }
        for payment_status, total_amount in results
    ]
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.booking_service import BookingService
from app.models.booking import Booking
from app.models.customer import Customer
from app.models.vendor import Vendor
from app.models.user import User
from app.core.deps import get_current_user, require_role
from app.schemas.booking_service import (
    BookingServiceCreate,
    BookingServiceStatusUpdate,
    BookingServiceResponse
)


router = APIRouter(
    prefix="/booking-services",
    tags=["Booking Services"]
)



@router.post(
    "/",
    response_model=BookingServiceResponse,
    dependencies=[Depends(require_role("agency_admin"))]
)
def create_booking_service(
    service_data: BookingServiceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check booking belongs to current user's organization
    booking = (
        db.query(Booking)
        .join(
            Customer,
            Customer.id == Booking.customer_id
        )
        .filter(
            Booking.id == service_data.booking_id,
            Customer.organization_id == current_user.organization_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Check vendor belongs to current user's organization
    vendor = (
        db.query(Vendor)
        .filter(
            Vendor.id == service_data.vendor_id,
            Vendor.organization_id == current_user.organization_id
        )
        .first()
    )

    if not vendor:
        raise HTTPException(
            status_code=404,
            detail="Vendor not found"
        )

    booking_service = BookingService(
        booking_id=service_data.booking_id,
        vendor_id=service_data.vendor_id,
        service_type=service_data.service_type,
        service_date=service_data.service_date,
        cost=service_data.cost,
        status="Pending"
    )

    db.add(booking_service)
    db.commit()
    db.refresh(booking_service)

    return booking_service




@router.get(
    "/",
    response_model=list[BookingServiceResponse]
)
def get_booking_services(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Agency Admin / Travel Agent
    if current_user.role in ["agency_admin", "travel_agent"]:

        services = (
            db.query(BookingService)
            .join(
                Booking,
                Booking.id == BookingService.booking_id
            )
            .join(
                Customer,
                Customer.id == Booking.customer_id
            )
            .filter(
                Customer.organization_id == current_user.organization_id
            )
            .all()
        )

    # Vendor
    elif current_user.role == "vendor":

        vendor = (
            db.query(Vendor)
            .filter(
                Vendor.email == current_user.email,
                Vendor.organization_id == current_user.organization_id
            )
            .first()
        )

        if not vendor:
            raise HTTPException(
                status_code=404,
                detail="Vendor profile not found"
            )

        services = (
            db.query(BookingService)
            .filter(
                BookingService.vendor_id == vendor.id
            )
            .all()
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    return services




@router.get(
    "/{service_id}",
    response_model=BookingServiceResponse
)
def get_booking_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = (
        db.query(BookingService)
        .filter(
            BookingService.id == service_id
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=404,
            detail="Booking service not found"
        )

    # Agency Admin / Travel Agent
    if current_user.role in ["agency_admin", "travel_agent"]:

        booking = (
            db.query(Booking)
            .join(
                Customer,
                Customer.id == Booking.customer_id
            )
            .filter(
                Booking.id == service.booking_id,
                Customer.organization_id == current_user.organization_id
            )
            .first()
        )

        if not booking:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    # Vendor
    elif current_user.role == "vendor":

        vendor = (
            db.query(Vendor)
            .filter(
                Vendor.email == current_user.email,
                Vendor.organization_id == current_user.organization_id
            )
            .first()
        )

        if not vendor or service.vendor_id != vendor.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    return service




@router.patch(
    "/{service_id}/status",
    response_model=BookingServiceResponse,
    dependencies=[Depends(require_role("vendor"))]
)
def update_service_status(
    service_id: int,
    status_data: BookingServiceStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Find vendor profile
    vendor = (
        db.query(Vendor)
        .filter(
            Vendor.email == current_user.email,
            Vendor.organization_id == current_user.organization_id
        )
        .first()
    )

    if not vendor:
        raise HTTPException(
            status_code=404,
            detail="Vendor profile not found"
        )

    # Find assigned service
    service = (
        db.query(BookingService)
        .filter(
            BookingService.id == service_id,
            BookingService.vendor_id == vendor.id
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=404,
            detail="Assigned booking service not found"
        )

    service.status = status_data.status

    db.commit()
    db.refresh(service)

    return service
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.travel_document import TravelDocument
from app.models.booking import Booking
from app.models.customer import Customer
from app.models.tour_package import TourPackage
from app.models.tour_day import TourDay
from app.models.itinerary_activity import ItineraryActivity
from app.models.user import User

from app.core.deps import get_current_user

from app.schemas.travel_document import TravelDocumentResponse

from app.services.storage_service import upload_file

from app.services.pdf_service import (
    create_booking_pdf,
    create_itinerary_pdf,
    create_invoice_pdf,
    create_voucher_pdf
)


router = APIRouter(
    prefix="/documents",
    tags=["Travel Documents"]
)




@router.post(
    "/",
    response_model=TravelDocumentResponse
)
def upload_document(
    booking_id: int = Form(...),
    document_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Customer access
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    # Agency access
    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    # Other roles
    else:

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # Upload file to Cloudinary
    upload_result = upload_file(
        file=file.file,
        folder="travel-tour/documents"
    )

    file_url = upload_result.get("url")

    if not file_url:
        raise HTTPException(
            status_code=500,
            detail="File upload failed"
        )

    # Save document in database
    document = TravelDocument(
        booking_id=booking_id,
        document_type=document_type,
        file_url=file_url,
        uploaded_by=current_user.id
    )

    db.add(document)

    db.commit()

    db.refresh(document)

    return document




@router.get(
    "/booking/{booking_id}",
    response_model=list[TravelDocumentResponse]
)
def get_booking_documents(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Customer
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    # Agency users
    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    # Super admin
    elif current_user.role != "super_admin":

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    documents = (
        db.query(TravelDocument)
        .filter(
            TravelDocument.booking_id == booking_id
        )
        .all()
    )

    return documents




@router.get(
    "/booking-pdf/{booking_id}"
)
def booking_confirmation_pdf(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Access control
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role != "super_admin":

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # Get tour
    tour = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.tour_package_id
        )
        .first()
    )

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    # Get customer user
    customer_user = (
        db.query(User)
        .filter(
            User.id == customer.user_id
        )
        .first()
    )

    customer_name = (
        customer_user.full_name
        if customer_user
        else "Customer"
    )

    # Create PDF
    pdf_file = create_booking_pdf(
        booking_id=booking.id,
        customer_name=customer_name,
        tour_title=tour.title,
        number_of_people=booking.number_of_people,
        total_amount=booking.total_amount,
        paid_amount=booking.paid_amount,
        remaining_amount=booking.remaining_amount
    )

    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=booking_{booking.id}.pdf"
        }
    )




@router.get(
    "/itinerary-pdf/{booking_id}"
)
def itinerary_pdf(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Access control
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role != "super_admin":

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # Get tour
    tour = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.tour_package_id
        )
        .first()
    )

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    # Get customer user
    customer_user = (
        db.query(User)
        .filter(
            User.id == customer.user_id
        )
        .first()
    )

    customer_name = (
        customer_user.full_name
        if customer_user
        else "Customer"
    )

    # Get tour days
    tour_days = (
        db.query(TourDay)
        .filter(
            TourDay.tour_package_id == tour.id
        )
        .order_by(
            TourDay.day_number
        )
        .all()
    )

    days = []

    for day in tour_days:

        activities = (
            db.query(ItineraryActivity)
            .filter(
                ItineraryActivity.tour_day_id == day.id
            )
            .order_by(
                ItineraryActivity.start_time
            )
            .all()
        )

        days.append(
            {
                "day_number": day.day_number,
                "title": day.title,
                "description": day.description,
                "activities": [
                    {
                        "activity_name": activity.activity_name,
                        "location": activity.location,
                        "start_time": activity.start_time,
                        "end_time": activity.end_time,
                        "description": activity.description
                    }
                    for activity in activities
                ]
            }
        )

    # Create PDF
    pdf_file = create_itinerary_pdf(
        booking_id=booking.id,
        customer_name=customer_name,
        tour_title=tour.title,
        days=days
    )

    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=itinerary_{booking.id}.pdf"
        }
    )




@router.get(
    "/invoice-pdf/{booking_id}"
)
def invoice_pdf(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Access control
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role != "super_admin":

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # Get tour
    tour = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.tour_package_id
        )
        .first()
    )

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    # Get customer user
    customer_user = (
        db.query(User)
        .filter(
            User.id == customer.user_id
        )
        .first()
    )

    customer_name = (
        customer_user.full_name
        if customer_user
        else "Customer"
    )

    # Create PDF
    pdf_file = create_invoice_pdf(
        booking_id=booking.id,
        customer_name=customer_name,
        tour_title=tour.title,
        number_of_people=booking.number_of_people,
        total_amount=booking.total_amount,
        paid_amount=booking.paid_amount,
        remaining_amount=booking.remaining_amount
    )

    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=invoice_{booking.id}.pdf"
        }
    )



@router.get(
    "/voucher-pdf/{booking_id}"
)
def voucher_pdf(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Get booking
    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Get customer
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Access control
    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    elif current_user.role != "super_admin":

        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # Get tour
    tour = (
        db.query(TourPackage)
        .filter(
            TourPackage.id == booking.tour_package_id
        )
        .first()
    )

    if not tour:
        raise HTTPException(
            status_code=404,
            detail="Tour not found"
        )

    # Get customer user
    customer_user = (
        db.query(User)
        .filter(
            User.id == customer.user_id
        )
        .first()
    )

    customer_name = (
        customer_user.full_name
        if customer_user
        else "Customer"
    )

    # Create PDF
    pdf_file = create_voucher_pdf(
        booking_id=booking.id,
        customer_name=customer_name,
        tour_title=tour.title,
        number_of_people=booking.number_of_people
    )

    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=voucher_{booking.id}.pdf"
        }
    )
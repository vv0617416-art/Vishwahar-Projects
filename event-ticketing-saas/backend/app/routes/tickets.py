from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    BackgroundTasks
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.ticket import Ticket
from app.models.booking import Booking
from app.models.ticket_type import TicketType
from app.models.user import User
from app.models.event_staff import EventStaff

from app.schemas.ticket import (
    TicketCreate,
    TicketResponse,
    TicketScanRequest
)

from app.core.deps import (
    get_customer,
    get_staff
)

from app.utils.qrcode_generator import generate_qr
from app.utils.pdf_generator import generate_ticket_pdf
from app.utils.email_sender import send_booking_email


router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)




@router.post(
    "/",
    response_model=TicketResponse
)
def create_ticket(
    ticket: TicketCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):

    
    # Find customer's booking
    

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == ticket.booking_id,
            Booking.customer_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    
    # Payment must be completed

    if booking.payment_status != "paid":
        raise HTTPException(
            status_code=400,
            detail="Payment not completed"
        )

    
    # Check ticket type
    

    ticket_type = (
        db.query(TicketType)
        .filter(
            TicketType.id == ticket.ticket_type_id,
            TicketType.event_id == booking.event_id
        )
        .first()
    )

    if not ticket_type:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found for this event"
        )

    
    # Prevent duplicate ticket
    

    existing_ticket = (
        db.query(Ticket)
        .filter(
            Ticket.booking_id == booking.id
        )
        .first()
    )

    if existing_ticket:
        raise HTTPException(
            status_code=400,
            detail="Ticket already generated for this booking"
        )

    
    # Create ticket


    new_ticket = Ticket(
        booking_id=booking.id,
        ticket_type_id=ticket.ticket_type_id,
        is_used=False
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    
    # Generate QR Code
    

    qr_path = generate_qr(
        new_ticket.id
    )

    new_ticket.qr_code = qr_path


    # Generate PDF
    

    pdf_path = generate_ticket_pdf(
        new_ticket
    )

    new_ticket.ticket_pdf = pdf_path

    db.commit()
    db.refresh(new_ticket)

    
    # Send email in background
    

    background_tasks.add_task(
        send_booking_email,
        current_user.email,
        current_user.full_name
    )

    return new_ticket




@router.get(
    "/",
    response_model=list[TicketResponse]
)
def get_my_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):

    tickets = (
        db.query(Ticket)
        .join(Booking)
        .filter(
            Booking.customer_id == current_user.id
        )
        .all()
    )

    return tickets




@router.post(
    "/scan"
)
def scan_ticket(
    scan: TicketScanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff)
):


    # Check staff assignment


    staff = (
        db.query(EventStaff)
        .filter(
            EventStaff.user_id == current_user.id
        )
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=403,
            detail="Staff is not assigned to any event"
        )

    
    # Find ticket
    

    ticket = (
        db.query(Ticket)
        .join(Booking)
        .filter(
            Ticket.id == scan.ticket_id
        )
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    
    # Get booking
    

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == ticket.booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    
    # Check staff event assignment
    

    if staff.event_id != booking.event_id:
        raise HTTPException(
            status_code=403,
            detail="This ticket does not belong to your assigned event"
        )

    
    # Check payment
    

    if booking.payment_status != "paid":
        raise HTTPException(
            status_code=400,
            detail="Ticket payment is not completed"
        )

    
    # Check booking status
    

    if booking.booking_status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking is cancelled"
        )

    
    # Check already used
    

    if ticket.is_used:
        raise HTTPException(
            status_code=400,
            detail="Ticket already used"
        )

    

    ticket.is_used = True

    db.commit()
    db.refresh(ticket)

    return {
        "message": "Entry allowed",
        "ticket_id": ticket.id,
        "event_id": booking.event_id,
        "booking_id": booking.id
    }




@router.get(
    "/{ticket_id}",
    response_model=TicketResponse
)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):

    ticket = (
        db.query(Ticket)
        .join(Booking)
        .filter(
            Ticket.id == ticket_id,
            Booking.customer_id == current_user.id
        )
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    return ticket
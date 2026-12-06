from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.organization import Organization
from app.models.user import User
from app.models.event import Event
from app.models.booking import Booking
from app.models.ticket import Ticket
from app.models.event_staff import EventStaff

from app.schemas.dashboard import (
    SuperAdminDashboard,
    OrganizerDashboard,
    CustomerDashboard,
    StaffDashboard
)

from app.core.deps import (
    get_super_admin,
    get_organizer,
    get_customer,
    get_staff
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)




@router.get(
    "/super-admin",
    response_model=SuperAdminDashboard
)
def super_admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    total_organizations = (
        db.query(Organization).count()
    )

    total_users = (
        db.query(User).count()
    )

    total_events = (
        db.query(Event).count()
    )

    total_bookings = (
        db.query(Booking).count()
    )

    total_revenue = (
        db.query(
            func.sum(Booking.total_amount)
        )
        .filter(
            Booking.payment_status == "paid"
        )
        .scalar()
        or 0
    )

    return {
        "total_organizations": total_organizations,
        "total_users": total_users,
        "total_events": total_events,
        "total_bookings": total_bookings,
        "total_revenue": total_revenue
    }




@router.get(
    "/organizer",
    response_model=OrganizerDashboard
)
def organizer_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    my_events = (
        db.query(Event)
        .filter(
            Event.organization_id
            == current_user.organization_id
        )
        .count()
    )

    event_ids = [
        event.id
        for event in (
            db.query(Event)
            .filter(
                Event.organization_id
                == current_user.organization_id
            )
            .all()
        )
    ]

    total_bookings = 0

    if event_ids:
        total_bookings = (
            db.query(Booking)
            .filter(
                Booking.event_id.in_(event_ids)
            )
            .count()
        )

    tickets_sold = 0

    if event_ids:
        tickets_sold = (
            db.query(Ticket)
            .join(Booking)
            .filter(
                Booking.event_id.in_(event_ids)
            )
            .count()
        )

    revenue = 0

    if event_ids:
        revenue = (
            db.query(
                func.sum(
                    Booking.total_amount
                )
            )
            .filter(
                Booking.event_id.in_(event_ids),
                Booking.payment_status == "paid"
            )
            .scalar()
            or 0
        )

    return {
        "my_events": my_events,
        "total_bookings": total_bookings,
        "tickets_sold": tickets_sold,
        "revenue": revenue
    }




@router.get(
    "/customer",
    response_model=CustomerDashboard
)
def customer_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):

    
    # total bookings

    total_bookings = (
        db.query(Booking)
        .filter(
            Booking.customer_id
            == current_user.id
        )
        .count()
    )


    # Active Tickets

    active_tickets = (
        db.query(Ticket)
        .join(Booking)
        .filter(
            Booking.customer_id
            == current_user.id,
            Ticket.is_used == False
        )
        .count()
    )

    # Used Tickets

    used_tickets = (
        db.query(Ticket)
        .join(Booking)
        .filter(
            Booking.customer_id
            == current_user.id,
            Ticket.is_used == True
        )
        .count()
    )

    
    # Total Spent
    # Only Paid Bookings
   

    total_spent = (
        db.query(
            func.sum(
                Booking.total_amount
            )
        )
        .filter(
            Booking.customer_id
            == current_user.id,
            Booking.payment_status == "paid"
        )
        .scalar()
        or 0
    )

    return {
        "total_bookings": total_bookings,
        "active_tickets": active_tickets,
        "used_tickets": used_tickets,
        "total_spent": total_spent
    }




@router.get(
    "/staff",
    response_model=StaffDashboard
)
def staff_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff)
):

    
    # Assigned Events
    

    assigned_events = (
        db.query(EventStaff)
        .filter(
            EventStaff.user_id
            == current_user.id
        )
        .count()
    )

    
    # Tickets Scanned
    

    tickets_scanned = (
        db.query(Ticket)
        .filter(
            Ticket.is_used == True
        )
        .count()
    )

    return {
        "assigned_events": assigned_events,
        "tickets_scanned": tickets_scanned
    }
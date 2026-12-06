from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.ticket_type import TicketType
from app.models.event import Event
from app.models.user import User

from app.schemas.ticket_type import (
    TicketTypeCreate,
    TicketTypeResponse
)

from app.core.deps import (
    get_organizer,
    get_customer
)


router = APIRouter(
    prefix="/ticket-types",
    tags=["Ticket Types"]
)




@router.post(
    "/",
    response_model=TicketTypeResponse
)
def create_ticket_type(
    ticket: TicketTypeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    event = (
        db.query(Event)
        .filter(Event.id == ticket.event_id)
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    new_ticket = TicketType(
        event_id=ticket.event_id,
        name=ticket.name,
        price=ticket.price,
        quantity=ticket.quantity
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket




@router.get(
    "/",
    response_model=list[TicketTypeResponse]
)
def get_ticket_types(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    return db.query(TicketType).all()




@router.get(
    "/customer",
    response_model=list[TicketTypeResponse]
)
def get_customer_ticket_types(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):
    return db.query(TicketType).all()




@router.get(
    "/event/{event_id}",
    response_model=list[TicketTypeResponse]
)
def get_ticket_types_by_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_customer)
):
    # Check event exists
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    # Get ticket types for this event
    ticket_types = (
        db.query(TicketType)
        .filter(
            TicketType.event_id == event_id
        )
        .all()
    )

    return ticket_types




@router.get(
    "/{ticket_type_id}",
    response_model=TicketTypeResponse
)
def get_ticket_type(
    ticket_type_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    ticket = (
        db.query(TicketType)
        .filter(
            TicketType.id == ticket_type_id
        )
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found"
        )

    return ticket




@router.put(
    "/{ticket_type_id}",
    response_model=TicketTypeResponse
)
def update_ticket_type(
    ticket_type_id: int,
    ticket: TicketTypeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    db_ticket = (
        db.query(TicketType)
        .filter(
            TicketType.id == ticket_type_id
        )
        .first()
    )

    if not db_ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found"
        )

    event = (
        db.query(Event)
        .filter(
            Event.id == ticket.event_id
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db_ticket.event_id = ticket.event_id
    db_ticket.name = ticket.name
    db_ticket.price = ticket.price
    db_ticket.quantity = ticket.quantity

    db.commit()
    db.refresh(db_ticket)

    return db_ticket




@router.delete(
    "/{ticket_type_id}"
)
def delete_ticket_type(
    ticket_type_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    ticket = (
        db.query(TicketType)
        .filter(
            TicketType.id == ticket_type_id
        )
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found"
        )

    db.delete(ticket)
    db.commit()

    return {
        "message": "Ticket type deleted successfully"
    }
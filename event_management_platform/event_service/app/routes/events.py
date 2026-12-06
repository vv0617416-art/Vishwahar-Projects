from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Header
)

from sqlalchemy.orm import Session
from sqlalchemy import update

from app.core.database import get_db, SessionLocal
from app.core.config import settings
from app.core.dependencies import require_role
from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate, EventResponse


router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


# Create Event - Admin only
@router.post(
    "/",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    new_event = Event(
        name=event_data.name,
        description=event_data.description,
        venue=event_data.venue,
        date=event_data.date,
        time=event_data.time,
        ticket_price=event_data.ticket_price,
        total_tickets=event_data.total_tickets,
        available_tickets=event_data.total_tickets,
        status="Published"
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# Browse and Search Events - Public
@router.get(
    "/",
    response_model=list[EventResponse]
)
def get_events(
    search: str = None,
    db: Session = Depends(get_db)
):

    query = db.query(Event).filter(
        Event.status == "Published",
        Event.date >= date.today()
    )

    if search:
        query = query.filter(
            Event.name.ilike(f"%{search}%")
        )

    return query.order_by(Event.date.asc()).all()


# Get Event Details - Public
@router.get(
    "/{event_id}",
    response_model=EventResponse
)
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):

    event = db.query(Event).filter(
        Event.id == event_id,
        Event.status == "Published"
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event


# Update Event - Admin only
@router.put(
    "/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if event.status == "Cancelled":
        raise HTTPException(
            status_code=400,
            detail="Cancelled events cannot be updated"
        )

    update_data = event_data.model_dump(exclude_unset=True)

    if "total_tickets" in update_data:
        sold_tickets = event.total_tickets - event.available_tickets

        new_total = update_data["total_tickets"]

        if new_total < sold_tickets:
            raise HTTPException(
                status_code=400,
                detail="Total tickets cannot be less than tickets already sold"
            )

        event.available_tickets = new_total - sold_tickets

    for key, value in update_data.items():
        if key != "total_tickets":
            setattr(event, key, value)

    db.commit()
    db.refresh(event)

    return event


# Cancel Event - Admin only
@router.delete(
    "/{event_id}"
)
def cancel_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if event.status == "Cancelled":
        raise HTTPException(
            status_code=400,
            detail="Event already cancelled"
        )

    event.status = "Cancelled"

    db.commit()

    return {
        "message": "Event cancelled successfully"
    }


# Reserve Tickets - Internal Service Only
@router.post("/{event_id}/reserve")
def reserve_tickets(
    event_id: int,
    quantity: int,
    x_internal_token: str = Header(...)
):

    if x_internal_token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            status_code=403,
            detail="Invalid internal service token"
        )

    if quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    db = SessionLocal()

    try:

        result = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.status == "Published",
                Event.date >= date.today(),
                Event.available_tickets >= quantity
            )
            .values(
                available_tickets=Event.available_tickets - quantity
            )
        )

        if result.rowcount != 1:
            db.rollback()

            raise HTTPException(
                status_code=400,
                detail="Event unavailable or insufficient tickets"
            )

        db.commit()

        return {
            "message": "Tickets reserved successfully",
            "event_id": event_id,
            "quantity": quantity
        }

    finally:
        db.close()


# Release Tickets - Internal Service Only
@router.post("/{event_id}/release")
def release_tickets(
    event_id: int,
    quantity: int,
    x_internal_token: str = Header(...)
):

    if x_internal_token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            status_code=403,
            detail="Invalid internal service token"
        )

    if quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    db = SessionLocal()

    try:

        result = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.available_tickets + quantity <= Event.total_tickets
            )
            .values(
                available_tickets=Event.available_tickets + quantity
            )
        )

        if result.rowcount != 1:
            db.rollback()

            raise HTTPException(
                status_code=400,
                detail="Unable to release tickets"
            )

        db.commit()

        return {
            "message": "Tickets released successfully",
            "event_id": event_id,
            "quantity": quantity
        }

    finally:
        db.close()
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.event import Event

from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse
)

from app.utils.dependencies import (
    admin_only,
    get_current_user
)

router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


# CREATE EVENT
@router.post("/")
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):

    new_event = Event(
        title=event.title,
        description=event.description,
        location=event.location,
        image=event.image,
        event_date=event.event_date,
        total_tickets=event.total_tickets,
        available_tickets=event.total_tickets,
        ticket_price=event.ticket_price,
    
    )

    db.add(new_event)

    db.commit()

    db.refresh(new_event)

    return {
        "message": "Event created successfully",
        "event": new_event
    }


# GET ALL EVENTS
@router.get("/", response_model=list[EventResponse])
def get_events(
    db: Session = Depends(get_db)
):

    events = db.query(Event).all()

    return events


# GET SINGLE EVENT
@router.get("/{event_id}",
            response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event


# UPDATE EVENT
@router.put("/{event_id}")
def update_event(
    event_id: int,
    updated_data: EventUpdate,
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if updated_data.title is not None:
        event.title = updated_data.title

    if updated_data.description is not None:
        event.description = updated_data.description

    if updated_data.location is not None:
        event.location = updated_data.location

    if updated_data.image is not None:
        event.image = updated_data.image

    if updated_data.event_date is not None:
        event.event_date = updated_data.event_date

    if updated_data.total_tickets is not None:

        booked_tickets = (
            event.total_tickets -
            event.available_tickets
        )

        if updated_data.total_tickets < booked_tickets:

            raise HTTPException(
                status_code=400,
                detail="Total tickets cannot be less than booked tickets"
            )

        event.available_tickets = (
            updated_data.total_tickets -
            booked_tickets
        )

        event.total_tickets = (
            updated_data.total_tickets
        )

    db.commit()

    db.refresh(event)

    return {
        "message": "Event updated successfully",
        "event": event
    }


# DELETE EVENT
@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db.delete(event)

    db.commit()

    return {
        "message": "Event deleted successfully"
    }
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.event import Event
from app.models.organization import Organization
from app.models.user import User

from app.schemas.event import (
    EventCreate,
    EventResponse
)

from app.core.deps import get_organizer
from fastapi import UploadFile, File

from app.utils.cloudinary_upload import upload_image
from app.core.deps import get_current_user
router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


@router.post(
    "/",
    response_model=EventResponse
)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    organization = (
        db.query(Organization)
        .filter(
            Organization.id == event.organization_id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    new_event = Event(
        organization_id=event.organization_id,
        title=event.title,
        description=event.description,
        venue=event.venue,
        event_date=event.event_date,
        capacity=event.capacity,
        banner_image=event.banner_image,
        status=event.status
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event

@router.get("/", response_model=list[EventResponse])
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(Event)
        .filter(Event.status == "active")
        .all()
    )
@router.get(
    "/{event_id}",
    response_model=EventResponse
)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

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

    return event
@router.put(
    "/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: int,
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    db_event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if not db_event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    db_event.organization_id = event.organization_id
    db_event.title = event.title
    db_event.description = event.description
    db_event.venue = event.venue
    db_event.event_date = event.event_date
    db_event.capacity = event.capacity
    db_event.banner_image = event.banner_image
    db_event.status = event.status

    db.commit()
    db.refresh(db_event)

    return db_event

@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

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

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully"
    }
@router.post("/{event_id}/upload-banner")
def upload_banner(
    event_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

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

    image_url = upload_image(file.file)

    event.banner_image = image_url

    db.commit()
    db.refresh(event)

    return {
        "banner_image": image_url
    }
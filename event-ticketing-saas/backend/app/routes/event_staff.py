from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.event_staff import EventStaff
from app.models.organization import Organization
from app.models.event import Event
from app.models.user import User

from app.schemas.event_staff import (
    EventStaffCreate,
    EventStaffUpdate,
    EventStaffResponse
)

from app.core.deps import get_organizer


router = APIRouter(
    prefix="/event-staff",
    tags=["Event Staff"]
)




@router.post(
    "/",
    response_model=EventStaffResponse
)
def create_event_staff(
    staff: EventStaffCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    # Check Organization
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == staff.organization_id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    # Check Event
    event = (
        db.query(Event)
        .filter(
            Event.id == staff.event_id
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    # Check User
    user = (
        db.query(User)
        .filter(
            User.id == staff.user_id
        )
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Check existing assignment
    existing_staff = (
        db.query(EventStaff)
        .filter(
            EventStaff.user_id == staff.user_id
        )
        .first()
    )

    if existing_staff:
        raise HTTPException(
            status_code=400,
            detail="User already assigned as staff"
        )

    # Create Event Staff
    new_staff = EventStaff(
        organization_id=staff.organization_id,
        event_id=staff.event_id,
        user_id=staff.user_id,
        designation=staff.designation
    )

    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)

    return new_staff




@router.get(
    "/",
    response_model=list[EventStaffResponse]
)
def get_event_staff(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    return db.query(EventStaff).all()




@router.get(
    "/{staff_id}",
    response_model=EventStaffResponse
)
def get_staff(
    staff_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    staff = (
        db.query(EventStaff)
        .filter(
            EventStaff.id == staff_id
        )
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff not found"
        )

    return staff




@router.put(
    "/{staff_id}",
    response_model=EventStaffResponse
)
def update_staff(
    staff_id: int,
    staff_data: EventStaffUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    staff = (
        db.query(EventStaff)
        .filter(
            EventStaff.id == staff_id
        )
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff not found"
        )

    # Check Organization
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == staff_data.organization_id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    # Check Event
    event = (
        db.query(Event)
        .filter(
            Event.id == staff_data.event_id
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    # Check User
    user = (
        db.query(User)
        .filter(
            User.id == staff_data.user_id
        )
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    staff.organization_id = staff_data.organization_id
    staff.event_id = staff_data.event_id
    staff.user_id = staff_data.user_id
    staff.designation = staff_data.designation

    db.commit()
    db.refresh(staff)

    return staff




@router.delete(
    "/{staff_id}"
)
def delete_staff(
    staff_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):
    staff = (
        db.query(EventStaff)
        .filter(
            EventStaff.id == staff_id
        )
        .first()
    )

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Staff not found"
        )

    db.delete(staff)
    db.commit()

    return {
        "message": "Event staff deleted successfully"
    }
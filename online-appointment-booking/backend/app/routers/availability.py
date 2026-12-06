from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.user import User
from app.models.service import Service
from app.models.availability_slot import (
    AvailabilitySlot,
    SlotStatus,
)
from app.schemas.availability import (
    AvailabilitySlotCreate,
    AvailabilitySlotResponse,
)


router = APIRouter(
    prefix="/availability",
    tags=["Availability Slots"],
)



@router.post(
    "/slots",
    response_model=AvailabilitySlotResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_slot(
    data: AvailabilitySlotCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    
    service = (
        db.query(Service)
        .filter(
            Service.id == data.service_id,
            Service.is_active.is_(True),
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )


    if data.date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create slot for a past date",
        )

    
    if data.start_time >= data.end_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Start time must be before end time",
        )

    
    existing_slot = (
        db.query(AvailabilitySlot)
        .filter(
            AvailabilitySlot.service_id == data.service_id,
            AvailabilitySlot.date == data.date,
            AvailabilitySlot.start_time == data.start_time,
            AvailabilitySlot.end_time == data.end_time,
        )
        .first()
    )

    if existing_slot:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Availability slot already exists",
        )

    slot = AvailabilitySlot(
        service_id=data.service_id,
        date=data.date,
        start_time=data.start_time,
        end_time=data.end_time,
        status=SlotStatus.AVAILABLE,
    )

    db.add(slot)
    db.commit()
    db.refresh(slot)

    return slot


@router.get(
    "/slots",
    response_model=list[AvailabilitySlotResponse],
)
def get_available_slots(
    service_id: int,
    date: date,
    db: Session = Depends(get_db),
):
    service = (
        db.query(Service)
        .filter(
            Service.id == service_id,
            Service.is_active.is_(True),
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    slots = (
        db.query(AvailabilitySlot)
        .filter(
            AvailabilitySlot.service_id == service_id,
            AvailabilitySlot.date == date,
            AvailabilitySlot.status == SlotStatus.AVAILABLE,
        )
        .order_by(AvailabilitySlot.start_time)
        .all()
    )

    return slots



@router.delete(
    "/slots/{slot_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    slot = (
        db.query(AvailabilitySlot)
        .filter(AvailabilitySlot.id == slot_id)
        .first()
    )

    if not slot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Availability slot not found",
        )

    if slot.status == SlotStatus.BOOKED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Booked slot cannot be deleted",
        )

    db.delete(slot)
    db.commit()

    return None
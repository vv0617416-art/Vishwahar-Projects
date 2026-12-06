from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.models.workshop import Workshop
from app.schemas.workshop import (
    WorkshopCreate,
    WorkshopResponse,
    WorkshopUpdate,
)


router = APIRouter(
    prefix="/workshops",
    tags=["Workshops"],
)


@router.post(
    "",
    response_model=WorkshopResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workshop(
    data: WorkshopCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if data.end_time <= data.start_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time",
        )

    workshop = Workshop(
        title=data.title,
        description=data.description,
        speaker=data.speaker,
        date=data.date,
        start_time=data.start_time,
        end_time=data.end_time,
        price=data.price,
        capacity=data.capacity,
        available_seats=data.capacity,
    )

    db.add(workshop)
    db.commit()
    db.refresh(workshop)

    return workshop


@router.get(
    "",
    response_model=list[WorkshopResponse],
)
def get_workshops(
    search: str | None = Query(
        default=None,
    ),
    page: int = Query(
        default=1,
        ge=1,
    ),
    limit: int = Query(
        default=10,
        ge=1,
        le=100,
    ),
    db: Session = Depends(get_db),
):
    query = db.query(Workshop)

    if search:
        query = query.filter(
            Workshop.title.ilike(
                f"%{search}%"
            )
        )

    offset = (page - 1) * limit

    workshops = (
        query
        .order_by(Workshop.date.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return workshops


@router.get(
    "/{workshop_id}",
    response_model=WorkshopResponse,
)
def get_workshop(
    workshop_id: int,
    db: Session = Depends(get_db),
):
    workshop = (
        db.query(Workshop)
        .filter(Workshop.id == workshop_id)
        .first()
    )

    if workshop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workshop not found",
        )

    return workshop


@router.put(
    "/{workshop_id}",
    response_model=WorkshopResponse,
)
def update_workshop(
    workshop_id: int,
    data: WorkshopUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    workshop = (
        db.query(Workshop)
        .filter(Workshop.id == workshop_id)
        .first()
    )

    if workshop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workshop not found",
        )

    update_data = data.model_dump(
        exclude_unset=True
    )

    new_start_time = update_data.get(
        "start_time",
        workshop.start_time,
    )

    new_end_time = update_data.get(
        "end_time",
        workshop.end_time,
    )

    if new_end_time <= new_start_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time",
        )

    if "capacity" in update_data:
        new_capacity = update_data["capacity"]

        registered_seats = (
            workshop.capacity
            - workshop.available_seats
        )

        if new_capacity < registered_seats:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Capacity cannot be less than "
                    "already registered participants"
                ),
            )

        workshop.available_seats = (
            new_capacity - registered_seats
        )

    for field, value in update_data.items():
        if field != "capacity":
            setattr(
                workshop,
                field,
                value,
            )

    if "capacity" in update_data:
        workshop.capacity = new_capacity

    db.commit()
    db.refresh(workshop)

    return workshop


@router.delete(
    "/{workshop_id}",
)
def delete_workshop(
    workshop_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    workshop = (
        db.query(Workshop)
        .filter(Workshop.id == workshop_id)
        .first()
    )

    if workshop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workshop not found",
        )

    db.delete(workshop)
    db.commit()

    return {
        "message": "Workshop deleted successfully"
    }
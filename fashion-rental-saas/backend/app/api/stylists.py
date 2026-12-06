from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.stylist import Stylist
from app.schemas.stylist import StylistCreate
from app.core.dependencies import admin_required
from app.models.stylist_availability import StylistAvailability
from app.schemas.stylist_availability import AvailabilityCreate

router = APIRouter(
    prefix="/stylists",
    tags=["Stylists"]
)

@router.post("/create")
def create_stylist(
    data: StylistCreate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):

    stylist = Stylist(
        user_id=data.user_id,
        specialization=data.specialization,
        bio=data.bio
    )

    db.add(stylist)
    db.commit()
    db.refresh(stylist)

    return stylist

@router.get("/")
def get_stylists(
    db: Session = Depends(get_db)
):
    return db.query(Stylist).all()

@router.post("/{stylist_id}/availability")
def add_availability(
    stylist_id: int,
    data: AvailabilityCreate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):

    availability = StylistAvailability(
        stylist_id=stylist_id,
        available_date=data.available_date,
        available_time=data.available_time
    )

    db.add(availability)
    db.commit()
    db.refresh(availability)

    return availability
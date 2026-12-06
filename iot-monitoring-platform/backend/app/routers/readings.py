
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.device import Device
from app.models.sensor_reading import SensorReading
from app.schemas.sensor_reading import (
    SensorReadingCreate,
    SensorReadingResponse,
)
from app.services.alert_service import evaluate_reading


router = APIRouter(
    prefix="/readings",
    tags=["Sensor Readings"],
)


@router.post(
    "/{device_id}",
    response_model=SensorReadingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_reading(
    device_id: int,
    reading_data: SensorReadingCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    device = (
        db.query(Device)
        .filter(
            Device.id == device_id,
            Device.is_active.is_(True),
        )
        .first()
    )

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active device not found",
        )

    duplicate = (
        db.query(SensorReading)
        .filter(
            SensorReading.device_id == device_id,
            SensorReading.event_id == reading_data.event_id,
        )
        .first()
    )

    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This event has already been recorded for the device",
        )

    reading = SensorReading(
        device_id=device_id,
        **reading_data.model_dump(),
    )

    db.add(reading)

    try:
        db.commit()
        db.refresh(reading)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Duplicate sensor event",
        )

    device.last_seen_at = reading.recorded_at
    device.status = "ONLINE"
    db.commit()

    try:
        evaluate_reading(db, reading)
    except Exception:
        db.rollback()
        raise

    return reading


@router.get("/", response_model=list[SensorReadingResponse])
def list_readings(
    device_id: int | None = Query(default=None, gt=0),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(SensorReading)

    if device_id is not None:
        query = query.filter(
            SensorReading.device_id == device_id
        )

    return (
        query.order_by(SensorReading.recorded_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get(
    "/device/{device_id}",
    response_model=list[SensorReadingResponse],
)
def get_device_readings(
    device_id: int,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    device = (
        db.query(Device)
        .filter(Device.id == device_id)
        .first()
    )

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found",
        )

    return (
        db.query(SensorReading)
        .filter(SensorReading.device_id == device_id)
        .order_by(SensorReading.recorded_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

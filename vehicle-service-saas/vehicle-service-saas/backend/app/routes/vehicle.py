from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.vehicle import Vehicle
from app.models.user import User
from app.schemas.vehicle import VehicleCreate, VehicleUpdate
from fastapi import UploadFile, File
from app.models.service_appointment import ServiceAppointment
from app.models.work_order import WorkOrder
from sqlalchemy import func
from app.utils.cloudinary import upload_image
from fastapi import APIRouter, Depends, File, UploadFile, Query
router = APIRouter(
    prefix="/vehicles",
    tags=["Vehicles"]
)
@router.post("/")
def create_vehicle(
    vehicle: VehicleCreate,
    db: Session = Depends(get_db)
):

    customer = db.query(User).filter(
        User.id == vehicle.customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    new_vehicle = Vehicle(
        customer_id=vehicle.customer_id,
        vehicle_number=vehicle.vehicle_number,
        manufacturer=vehicle.manufacturer,
        model=vehicle.model,
        year=vehicle.year,
        mileage=vehicle.mileage
    )

    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)

    return {
        "message": "Vehicle created successfully",
        "id": new_vehicle.id
    }
@router.get("/")
def get_all_vehicles(db: Session = Depends(get_db)):
    return db.query(Vehicle).all()
@router.get("/{vehicle_id}")
def get_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db)
):

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    return vehicle
@router.put("/{vehicle_id}")
def update_vehicle(
    vehicle_id: int,
    updated_vehicle: VehicleUpdate,
    db: Session = Depends(get_db)
):

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    vehicle.customer_id = updated_vehicle.customer_id
    vehicle.vehicle_number = updated_vehicle.vehicle_number
    vehicle.manufacturer = updated_vehicle.manufacturer
    vehicle.model = updated_vehicle.model
    vehicle.year = updated_vehicle.year
    vehicle.mileage = updated_vehicle.mileage

    db.commit()
    db.refresh(vehicle)

    return {
        "message": "Vehicle updated successfully"
    }
@router.delete("/{vehicle_id}")
def delete_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db)
):

    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    db.delete(vehicle)
    db.commit()

    return {
        "message": "Vehicle deleted successfully"
    }
@router.post("/upload-image/{vehicle_id}")
def upload_vehicle_image(
    vehicle_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    vehicle = (
        db.query(Vehicle)
        .filter(Vehicle.id == vehicle_id)
        .first()
    )

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    image_url = upload_image(file)

    vehicle.image_url = image_url

    db.commit()
    db.refresh(vehicle)

    return {
        "message": "Vehicle image uploaded successfully",
        "image_url": image_url,
    }
@router.get("/{vehicle_id}/image")
def get_vehicle_image(
    vehicle_id: int,
    db: Session = Depends(get_db),
):
    vehicle = (
        db.query(Vehicle)
        .filter(Vehicle.id == vehicle_id)
        .first()
    )

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    return {
        "vehicle_id": vehicle.id,
        "vehicle_number": vehicle.vehicle_number,
        "image_url": vehicle.image_url,
    }
@router.get("/{vehicle_id}/service-history")
def get_vehicle_service_history(
    vehicle_id: int,
    db: Session = Depends(get_db),
):
    vehicle = (
        db.query(Vehicle)
        .filter(Vehicle.id == vehicle_id)
        .first()
    )

    if not vehicle:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found",
        )

    appointments = (
        db.query(ServiceAppointment)
        .filter(
            ServiceAppointment.vehicle_id == vehicle_id
        )
        .all()
    )

    history = []

    total_amount = 0

    for appointment in appointments:

        work_order = (
            db.query(WorkOrder)
            .filter(
                WorkOrder.appointment_id == appointment.id
            )
            .first()
        )

        cost = 0

        if work_order and work_order.actual_cost:
            cost = work_order.actual_cost

        total_amount += cost

        history.append(
            {
                "appointment_id": appointment.id,
                "appointment_date": appointment.appointment_date,
                "service_type": appointment.service_type,
                "status": appointment.status,
                "actual_cost": cost,
            }
        )

    return {
        "vehicle_id": vehicle.id,
        "vehicle_number": vehicle.vehicle_number,
        "manufacturer": vehicle.manufacturer,
        "model": vehicle.model,
        "total_services": len(history),
        "total_amount": total_amount,
        "history": history,
    }
@router.get("/search")
def search_vehicles(
    search: str = Query(...),
    db: Session = Depends(get_db)
):
    vehicles = (
        db.query(Vehicle)
        .filter(
            Vehicle.vehicle_number.ilike(f"%{search}%")
        )
        .all()
    )

    return vehicles
@router.get("/manufacturer/{manufacturer}")
def get_vehicles_by_manufacturer(
    manufacturer: str,
    db: Session = Depends(get_db)
):
    vehicles = (
        db.query(Vehicle)
        .filter(Vehicle.manufacturer == manufacturer)
        .all()
    )

    return vehicles
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.service_center import ServiceCenter
from app.schemas.service_center import (
    ServiceCenterCreate,
    ServiceCenterUpdate,
)

router = APIRouter(
    prefix="/service-centers",
    tags=["Service Centers"]
)
@router.post("/")
def create_service_center(
    service_center: ServiceCenterCreate,
    db: Session = Depends(get_db)
):

    new_service_center = ServiceCenter(
        name=service_center.name,
        address=service_center.address,
        phone=service_center.phone
    )

    db.add(new_service_center)
    db.commit()
    db.refresh(new_service_center)

    return {
        "message": "Service Center created successfully",
        "id": new_service_center.id
    }
@router.get("/")
def get_all_service_centers(db: Session = Depends(get_db)):

    service_centers = db.query(ServiceCenter).all()

    return service_centers
@router.get("/{service_center_id}")
def get_service_center(
    service_center_id: int,
    db: Session = Depends(get_db)
):

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    return service_center
@router.put("/{service_center_id}")
def update_service_center(
    service_center_id: int,
    service_center: ServiceCenterUpdate,
    db: Session = Depends(get_db)
):

    existing_service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == service_center_id
    ).first()

    if not existing_service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    existing_service_center.name = service_center.name
    existing_service_center.address = service_center.address
    existing_service_center.phone = service_center.phone

    db.commit()
    db.refresh(existing_service_center)

    return {
        "message": "Service Center updated successfully"
    }
@router.delete("/{service_center_id}")
def delete_service_center(
    service_center_id: int,
    db: Session = Depends(get_db)
):

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    db.delete(service_center)
    db.commit()

    return {
        "message": "Service Center deleted successfully"
    }
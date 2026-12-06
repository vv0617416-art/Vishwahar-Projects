from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.spare_part import SparePart
from app.models.service_center import ServiceCenter
from app.schemas.spare_part import (
    SparePartCreate,
    SparePartUpdate,
)

router = APIRouter(
    prefix="/spare-parts",
    tags=["Spare Parts"]
)
@router.post("/")
def create_spare_part(
    spare_part: SparePartCreate,
    db: Session = Depends(get_db)
):

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == spare_part.service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    new_spare_part = SparePart(
        service_center_id=spare_part.service_center_id,
        part_name=spare_part.part_name,
        stock_quantity=spare_part.stock_quantity,
        minimum_stock=spare_part.minimum_stock,
        price=spare_part.price
    )

    db.add(new_spare_part)
    db.commit()
    db.refresh(new_spare_part)

    return {
        "message": "Spare Part created successfully",
        "id": new_spare_part.id
    }
@router.get("/")
def get_all_spare_parts(
    db: Session = Depends(get_db)
):
    return db.query(SparePart).all()
@router.get("/low-stock")
def get_low_stock_parts(
    db: Session = Depends(get_db)
):
    parts = (
        db.query(SparePart)
        .filter(
            SparePart.stock_quantity <= SparePart.minimum_stock
        )
        .all()
    )

    return parts
@router.get("/{spare_part_id}")
def get_spare_part(
    spare_part_id: int,
    db: Session = Depends(get_db)
):

    spare_part = db.query(SparePart).filter(
        SparePart.id == spare_part_id
    ).first()

    if not spare_part:
        raise HTTPException(
            status_code=404,
            detail="Spare Part not found"
        )

    return spare_part
@router.put("/{spare_part_id}")
def update_spare_part(
    spare_part_id: int,
    updated_spare_part: SparePartUpdate,
    db: Session = Depends(get_db)
):

    spare_part = db.query(SparePart).filter(
        SparePart.id == spare_part_id
    ).first()

    if not spare_part:
        raise HTTPException(
            status_code=404,
            detail="Spare Part not found"
        )

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == updated_spare_part.service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    spare_part.service_center_id = updated_spare_part.service_center_id
    spare_part.part_name = updated_spare_part.part_name
    spare_part.stock_quantity = updated_spare_part.stock_quantity
    spare_part.minimum_stock = updated_spare_part.minimum_stock
    spare_part.price = updated_spare_part.price

    db.commit()
    db.refresh(spare_part)

    return {
        "message": "Spare Part updated successfully"
    }
@router.delete("/{spare_part_id}")
def delete_spare_part(
    spare_part_id: int,
    db: Session = Depends(get_db)
):

    spare_part = db.query(SparePart).filter(
        SparePart.id == spare_part_id
    ).first()

    if not spare_part:
        raise HTTPException(
            status_code=404,
            detail="Spare Part not found"
        )

    db.delete(spare_part)
    db.commit()

    return {
        "message": "Spare Part deleted successfully"
    }
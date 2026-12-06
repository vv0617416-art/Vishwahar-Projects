from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.mechanic import Mechanic
from app.models.service_center import ServiceCenter
from app.models.user import User

from app.schemas.mechanic import (
    MechanicCreate,
    MechanicUpdate,
)

router = APIRouter(
    prefix="/mechanics",
    tags=["Mechanics"]
)


@router.post("/")
def create_mechanic(
    mechanic: MechanicCreate,
    db: Session = Depends(get_db)
):

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == mechanic.service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    user = db.query(User).filter(
        User.id == mechanic.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    new_mechanic = Mechanic(
        user_id=mechanic.user_id,
        service_center_id=mechanic.service_center_id,
        full_name=mechanic.full_name,
        email=mechanic.email,
        phone=mechanic.phone,
        specialization=mechanic.specialization,
        experience=mechanic.experience,
        status=mechanic.status
    )

    db.add(new_mechanic)
    db.commit()
    db.refresh(new_mechanic)

    return {
        "message": "Mechanic created successfully",
        "id": new_mechanic.id
    }


@router.get("/")
def get_all_mechanics(
    db: Session = Depends(get_db)
):
    return db.query(Mechanic).all()


@router.get("/{mechanic_id}")
def get_mechanic(
    mechanic_id: int,
    db: Session = Depends(get_db)
):

    mechanic = db.query(Mechanic).filter(
        Mechanic.id == mechanic_id
    ).first()

    if not mechanic:
        raise HTTPException(
            status_code=404,
            detail="Mechanic not found"
        )

    return mechanic


@router.put("/{mechanic_id}")
def update_mechanic(
    mechanic_id: int,
    updated_mechanic: MechanicUpdate,
    db: Session = Depends(get_db)
):

    mechanic = db.query(Mechanic).filter(
        Mechanic.id == mechanic_id
    ).first()

    if not mechanic:
        raise HTTPException(
            status_code=404,
            detail="Mechanic not found"
        )

    service_center = db.query(ServiceCenter).filter(
        ServiceCenter.id == updated_mechanic.service_center_id
    ).first()

    if not service_center:
        raise HTTPException(
            status_code=404,
            detail="Service Center not found"
        )

    user = db.query(User).filter(
        User.id == updated_mechanic.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    mechanic.user_id = updated_mechanic.user_id
    mechanic.service_center_id = updated_mechanic.service_center_id
    mechanic.full_name = updated_mechanic.full_name
    mechanic.email = updated_mechanic.email
    mechanic.phone = updated_mechanic.phone
    mechanic.specialization = updated_mechanic.specialization
    mechanic.experience = updated_mechanic.experience
    mechanic.status = updated_mechanic.status

    db.commit()
    db.refresh(mechanic)

    return {
        "message": "Mechanic updated successfully"
    }


@router.delete("/{mechanic_id}")
def delete_mechanic(
    mechanic_id: int,
    db: Session = Depends(get_db)
):

    mechanic = db.query(Mechanic).filter(
        Mechanic.id == mechanic_id
    ).first()

    if not mechanic:
        raise HTTPException(
            status_code=404,
            detail="Mechanic not found"
        )

    db.delete(mechanic)
    db.commit()

    return {
        "message": "Mechanic deleted successfully"
    }
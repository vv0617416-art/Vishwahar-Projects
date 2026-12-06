from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.pharmacy import Pharmacy
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.pharmacy import (
    PharmacyCreate,
    PharmacyUpdate,
    PharmacyResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/pharmacy",
    tags=["Pharmacy"]
)


@router.post("/", response_model=PharmacyResponse)
def create_medicine(
    medicine: PharmacyCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Pharmacist":
        raise HTTPException(
            status_code=403,
            detail="Only Pharmacist can create medicines"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == medicine.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if medicine.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create medicine for another hospital"
        )

    if not medicine.medicine_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Medicine name is required"
        )

    if not medicine.manufacturer.strip():
        raise HTTPException(
            status_code=400,
            detail="Manufacturer is required"
        )

    if medicine.price <= 0:
        raise HTTPException(
            status_code=400,
            detail="Price must be greater than zero"
        )

    if medicine.stock < 0:
        raise HTTPException(
            status_code=400,
            detail="Stock cannot be negative"
        )

    existing_medicine = db.query(Pharmacy).filter(
        Pharmacy.hospital_id == medicine.hospital_id,
        func.lower(
            Pharmacy.medicine_name
        ) == medicine.medicine_name.lower()
    ).first()

    if existing_medicine:
        raise HTTPException(
            status_code=400,
            detail="Medicine already exists"
        )

    new_medicine = Pharmacy(
        hospital_id=medicine.hospital_id,
        medicine_name=medicine.medicine_name,
        manufacturer=medicine.manufacturer,
        price=medicine.price,
        stock=medicine.stock
    )

    db.add(new_medicine)
    db.commit()
    db.refresh(new_medicine)

    return new_medicine


@router.get("/", response_model=list[PharmacyResponse])
def get_medicines(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Pharmacist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view medicines"
        )

    return db.query(Pharmacy).filter(
        Pharmacy.hospital_id == current_user.hospital_id
    ).all()


@router.get("/{medicine_id}", response_model=PharmacyResponse)
def get_medicine(
    medicine_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Pharmacist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view medicine"
        )

    medicine = db.query(Pharmacy).filter(
        Pharmacy.id == medicine_id,
        Pharmacy.hospital_id == current_user.hospital_id
    ).first()

    if not medicine:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    return medicine
@router.put("/{medicine_id}", response_model=PharmacyResponse)
def update_medicine(
    medicine_id: int,
    medicine: PharmacyUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Pharmacist":
        raise HTTPException(
            status_code=403,
            detail="Only Pharmacist can update medicines"
        )

    db_medicine = db.query(Pharmacy).filter(
        Pharmacy.id == medicine_id,
        Pharmacy.hospital_id == current_user.hospital_id
    ).first()

    if not db_medicine:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    if not medicine.medicine_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Medicine name is required"
        )

    if not medicine.manufacturer.strip():
        raise HTTPException(
            status_code=400,
            detail="Manufacturer is required"
        )

    if medicine.price <= 0:
        raise HTTPException(
            status_code=400,
            detail="Price must be greater than zero"
        )

    if medicine.stock < 0:
        raise HTTPException(
            status_code=400,
            detail="Stock cannot be negative"
        )

    existing_medicine = db.query(Pharmacy).filter(
        Pharmacy.hospital_id == current_user.hospital_id,
        func.lower(
            Pharmacy.medicine_name
        ) == medicine.medicine_name.lower(),
        Pharmacy.id != medicine_id
    ).first()

    if existing_medicine:
        raise HTTPException(
            status_code=400,
            detail="Medicine already exists"
        )

    db_medicine.medicine_name = medicine.medicine_name
    db_medicine.manufacturer = medicine.manufacturer
    db_medicine.price = medicine.price
    db_medicine.stock = medicine.stock

    db.commit()
    db.refresh(db_medicine)

    return db_medicine


@router.delete("/{medicine_id}")
def delete_medicine(
    medicine_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Pharmacist":
        raise HTTPException(
            status_code=403,
            detail="Only Pharmacist can delete medicines"
        )

    medicine = db.query(Pharmacy).filter(
        Pharmacy.id == medicine_id,
        Pharmacy.hospital_id == current_user.hospital_id
    ).first()

    if not medicine:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    db.delete(medicine)
    db.commit()

    return {
        "message": "Medicine deleted successfully"
    }
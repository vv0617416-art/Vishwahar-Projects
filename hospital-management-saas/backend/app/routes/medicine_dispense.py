from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.medicine_dispense import MedicineDispense
from app.models.pharmacy import Pharmacy
from app.models.patient import Patient
from app.models.prescription import Prescription
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.medicine_dispense import (
    MedicineDispenseCreate,
    MedicineDispenseResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/dispense",
    tags=["Medicine Dispense"]
)


@router.post(
    "/",
    response_model=MedicineDispenseResponse
)
def dispense_medicine(
    dispense: MedicineDispenseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Pharmacist":
        raise HTTPException(
            status_code=403,
            detail="Only Pharmacist can dispense medicines"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == dispense.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if dispense.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot dispense medicine for another hospital"
        )

    patient = db.query(Patient).filter(
        Patient.id == dispense.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    if patient.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=400,
            detail="Patient does not belong to this hospital"
        )

    prescription = db.query(Prescription).filter(
        Prescription.id == dispense.prescription_id
    ).first()

    if not prescription:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found"
        )

    medicine = db.query(Pharmacy).filter(
        Pharmacy.id == dispense.medicine_id
    ).first()

    if not medicine:
        raise HTTPException(
            status_code=404,
            detail="Medicine not found"
        )

    if medicine.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=400,
            detail="Medicine does not belong to this hospital"
        )

    if dispense.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    if medicine.stock < dispense.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    medicine.stock -= dispense.quantity

    new_dispense = MedicineDispense(
        hospital_id=dispense.hospital_id,
        patient_id=dispense.patient_id,
        prescription_id=dispense.prescription_id,
        medicine_id=dispense.medicine_id,
        quantity=dispense.quantity,
        dispensed_by=current_user.id
    )

    db.add(new_dispense)
    db.commit()
    db.refresh(new_dispense)

    return new_dispense

@router.get(
    "/",
    response_model=list[MedicineDispenseResponse]
)
def get_dispensed_medicines(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Pharmacist",
        "Receptionist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view dispensed medicines"
        )

    return db.query(MedicineDispense).filter(
        MedicineDispense.hospital_id == current_user.hospital_id
    ).all()


@router.get(
    "/{dispense_id}",
    response_model=MedicineDispenseResponse
)
def get_dispensed_medicine(
    dispense_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Pharmacist",
        "Receptionist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view dispensed medicine"
        )

    dispense = db.query(MedicineDispense).filter(
        MedicineDispense.id == dispense_id,
        MedicineDispense.hospital_id == current_user.hospital_id
    ).first()

    if not dispense:
        raise HTTPException(
            status_code=404,
            detail="Dispensed medicine record not found"
        )

    return dispense
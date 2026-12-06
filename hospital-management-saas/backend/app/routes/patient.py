from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.patient import Patient
from app.models.hospital import Hospital
from app.models.user import User

from app.schemas.patient import (
    PatientCreate,
    PatientUpdate,
    PatientResponse
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)




@router.post(
    "/",
    response_model=PatientResponse
)
def create_patient(
    patient: PatientCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role not in [
        "Hospital Admin",
        "Receptionist"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin or Receptionist can create patients"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == patient.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if patient.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create patient for another hospital"
        )

    if patient.age <= 0:
        raise HTTPException(
            status_code=400,
            detail="Age must be greater than zero"
        )

    existing_email = db.query(Patient).filter(
        Patient.email == patient.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Patient email already exists"
        )

    existing_phone = db.query(Patient).filter(
        Patient.phone == patient.phone
    ).first()

    if existing_phone:
        raise HTTPException(
            status_code=400,
            detail="Patient phone already exists"
        )

    new_patient = Patient(
        hospital_id=patient.hospital_id,
        full_name=patient.full_name,
        age=patient.age,
        gender=patient.gender,
        phone=patient.phone,
        email=patient.email,
        address=patient.address,
        date_of_birth=patient.date_of_birth
    )

    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return new_patient




@router.get(
    "/",
    response_model=list[PatientResponse]
)
def get_patients(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor",
        "Pharmacist",
        "Lab Technician",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view patients"
        )

    return db.query(Patient).filter(
        Patient.hospital_id == current_user.hospital_id
    ).all()


@router.get(
    "/{patient_id}",
    response_model=PatientResponse
)
def get_patient(
    patient_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Receptionist",
        "Doctor",
        "Pharmacist",
        "Lab Technician",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view patient"
        )

    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == current_user.hospital_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    return patient




@router.put(
    "/{patient_id}",
    response_model=PatientResponse
)
def update_patient(
    patient_id: int,
    patient: PatientUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role not in [
        "Hospital Admin",
        "Receptionist"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin or Receptionist can update patients"
        )

    db_patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == current_user.hospital_id
    ).first()

    if not db_patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    if patient.age <= 0:
        raise HTTPException(
            status_code=400,
            detail="Age must be greater than zero"
        )

    existing_email = db.query(Patient).filter(
        Patient.email == patient.email,
        Patient.id != patient_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Patient email already exists"
        )

    existing_phone = db.query(Patient).filter(
        Patient.phone == patient.phone,
        Patient.id != patient_id
    ).first()

    if existing_phone:
        raise HTTPException(
            status_code=400,
            detail="Patient phone already exists"
        )

    db_patient.full_name = patient.full_name
    db_patient.age = patient.age
    db_patient.gender = patient.gender
    db_patient.phone = patient.phone
    db_patient.email = patient.email
    db_patient.address = patient.address
    db_patient.date_of_birth = patient.date_of_birth

    db.commit()
    db.refresh(db_patient)

    return db_patient


@router.delete("/{patient_id}")
def delete_patient(
    patient_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role not in [
        "Hospital Admin",
        "Receptionist"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Only Hospital Admin or Receptionist can delete patients"
        )

    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == current_user.hospital_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    db.delete(patient)
    db.commit()

    return {
        "message": "Patient deleted successfully"
    }
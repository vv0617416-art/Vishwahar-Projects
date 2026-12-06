
import httpx

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import get_current_user, require_role

from app.models.record import PatientRecord
from app.schemas.record import (
    PatientRecordCreate,
    PatientRecordUpdate,
    PatientRecordResponse
)


router = APIRouter(
    prefix="/records",
    tags=["Patient Medical Records"]
)


# Get Doctor Profile ID using Auth User ID
def get_doctor_profile_id(current_user: dict):

    url = f"{settings.DOCTOR_SERVICE_URL}/doctors/"

    try:
        response = httpx.get(
            url,
            headers={
                "Authorization": f"Bearer {current_user['token']}"
            },
            params={
                "skip": 0,
                "limit": 100
            },
            timeout=10
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail="Unable to retrieve doctor profiles"
            )

        doctors = response.json()

        for doctor in doctors:
            if int(doctor["user_id"]) == current_user["user_id"]:
                return doctor["id"]

        raise HTTPException(
            status_code=404,
            detail="Doctor profile not found"
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Doctor Service is unavailable"
        )


# Create Medical Record
@router.post(
    "/",
    response_model=PatientRecordResponse,
    status_code=status.HTTP_201_CREATED
)
def create_record(
    data: PatientRecordCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):

    doctor_id = get_doctor_profile_id(current_user)

    new_record = PatientRecord(
        patient_id=data.patient_id,
        doctor_id=doctor_id,
        appointment_id=data.appointment_id,
        record_type=data.record_type,
        title=data.title,
        description=data.description,
        diagnosis=data.diagnosis,
        prescription=data.prescription,
        record_date=data.record_date
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# Get Logged-in Patient Records
@router.get(
    "/my",
    response_model=list[PatientRecordResponse]
)
def get_my_records(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Patient"))
):

    records = db.query(PatientRecord).filter(
        PatientRecord.patient_id == current_user["user_id"]
    ).order_by(
        PatientRecord.record_date.desc()
    ).all()

    return records


# Get Doctor's Created Records
@router.get(
    "/doctor",
    response_model=list[PatientRecordResponse]
)
def get_doctor_records(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):

    doctor_id = get_doctor_profile_id(current_user)

    records = db.query(PatientRecord).filter(
        PatientRecord.doctor_id == doctor_id
    ).order_by(
        PatientRecord.record_date.desc()
    ).all()

    return records


# Admin - Get All Medical Records
@router.get(
    "/",
    response_model=list[PatientRecordResponse]
)
def get_all_records(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    return db.query(PatientRecord).order_by(
        PatientRecord.record_date.desc()
    ).all()


# Get Record By ID
@router.get(
    "/{record_id}",
    response_model=PatientRecordResponse
)
def get_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    record = db.query(PatientRecord).filter(
        PatientRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    if current_user["role"] == "Patient":
        if record.patient_id != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="You can only access your own medical records"
            )

    elif current_user["role"] == "Doctor":
        doctor_id = get_doctor_profile_id(current_user)

        if record.doctor_id != doctor_id:
            raise HTTPException(
                status_code=403,
                detail="You can only access records created by you"
            )

    elif current_user["role"] != "Admin":
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to access this record"
        )

    return record


# Update Medical Record
@router.put(
    "/{record_id}",
    response_model=PatientRecordResponse
)
def update_record(
    record_id: int,
    data: PatientRecordUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Doctor"))
):

    doctor_id = get_doctor_profile_id(current_user)

    record = db.query(PatientRecord).filter(
        PatientRecord.id == record_id,
        PatientRecord.doctor_id == doctor_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return record

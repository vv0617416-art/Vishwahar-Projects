from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.medical_record import MedicalRecord

from app.schemas.medical_record import (
    MedicalRecordCreate,
    MedicalRecordResponse
)

from app.core.dependencies import require_doctor

router = APIRouter(
    prefix="/medical-records",
    tags=["Medical Records"]
)
@router.post(
    "/create",
    response_model=MedicalRecordResponse
)
def create_medical_record(
    record: MedicalRecordCreate,
    db: Session = Depends(get_db),
    doctor=Depends(require_doctor)
):

    medical_record = MedicalRecord(
        patient_id=record.patient_id,
        doctor_id=record.doctor_id,
        diagnosis=record.diagnosis,
        notes=record.notes
    )

    db.add(medical_record)

    db.commit()

    db.refresh(medical_record)

    return medical_record
@router.get(
    "/patient/{patient_id}",
    response_model=list[MedicalRecordResponse]
)
def get_patient_records(
    patient_id: int,
    db: Session = Depends(get_db)
):
    return db.query(
        MedicalRecord
    ).filter(
        MedicalRecord.patient_id == patient_id
    ).all()
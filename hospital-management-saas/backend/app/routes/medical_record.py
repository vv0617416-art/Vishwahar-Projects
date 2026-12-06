from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.medical_record import MedicalRecord
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.medical_record import (
    MedicalRecordCreate,
    MedicalRecordUpdate,
    MedicalRecordResponse
)

from app.core.deps import get_current_user

from app.utils.pdf import generate_medical_report_pdf

router = APIRouter(
    prefix="/medical-records",
    tags=["Medical Records"]
)


@router.post("/", response_model=MedicalRecordResponse)
def create_medical_record(
    record: MedicalRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Doctor":
        raise HTTPException(
            status_code=403,
            detail="Only Doctor can create medical records"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == record.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if record.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create medical record for another hospital"
        )

    patient = db.query(Patient).filter(
        Patient.id == record.patient_id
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

    doctor = db.query(Doctor).filter(
        Doctor.id == record.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    if doctor.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=400,
            detail="Doctor does not belong to this hospital"
        )

    if not record.diagnosis.strip():
        raise HTTPException(
            status_code=400,
            detail="Diagnosis is required"
        )

    if not record.treatment.strip():
        raise HTTPException(
            status_code=400,
            detail="Treatment is required"
        )

    if not record.notes.strip():
        raise HTTPException(
            status_code=400,
            detail="Notes are required"
        )

    new_record = MedicalRecord(
        hospital_id=record.hospital_id,
        patient_id=record.patient_id,
        doctor_id=record.doctor_id,
        diagnosis=record.diagnosis,
        treatment=record.treatment,
        notes=record.notes
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/", response_model=list[MedicalRecordResponse])
def get_medical_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view medical records"
        )

    return db.query(MedicalRecord).filter(
        MedicalRecord.hospital_id == current_user.hospital_id
    ).all()


@router.get("/{record_id}", response_model=MedicalRecordResponse)
def get_medical_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view medical record"
        )

    record = db.query(MedicalRecord).filter(
        MedicalRecord.id == record_id,
        MedicalRecord.hospital_id == current_user.hospital_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    return record
@router.put("/{record_id}", response_model=MedicalRecordResponse)
def update_medical_record(
    record_id: int,
    record: MedicalRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Doctor":
        raise HTTPException(
            status_code=403,
            detail="Only Doctor can update medical records"
        )

    db_record = db.query(MedicalRecord).filter(
        MedicalRecord.id == record_id,
        MedicalRecord.hospital_id == current_user.hospital_id
    ).first()

    if not db_record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    if not record.diagnosis.strip():
        raise HTTPException(
            status_code=400,
            detail="Diagnosis is required"
        )

    if not record.treatment.strip():
        raise HTTPException(
            status_code=400,
            detail="Treatment is required"
        )

    if not record.notes.strip():
        raise HTTPException(
            status_code=400,
            detail="Notes are required"
        )

    db_record.diagnosis = record.diagnosis
    db_record.treatment = record.treatment
    db_record.notes = record.notes

    db.commit()
    db.refresh(db_record)

    return db_record


@router.delete("/{record_id}")
def delete_medical_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Doctor":
        raise HTTPException(
            status_code=403,
            detail="Only Doctor can delete medical records"
        )

    record = db.query(MedicalRecord).filter(
        MedicalRecord.id == record_id,
        MedicalRecord.hospital_id == current_user.hospital_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    db.delete(record)
    db.commit()

    return {
        "message": "Medical record deleted successfully"
    }


@router.get("/{record_id}/pdf")
def download_medical_report_pdf(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to download medical report"
        )

    medical_record = db.query(MedicalRecord).filter(
        MedicalRecord.id == record_id,
        MedicalRecord.hospital_id == current_user.hospital_id
    ).first()

    if not medical_record:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found"
        )

    patient = db.query(Patient).filter(
        Patient.id == medical_record.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == medical_record.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    pdf = generate_medical_report_pdf(
        medical_record,
        patient,
        doctor
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=medical_report_{medical_record.id}.pdf"
        }
    )
from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.models.prescription import Prescription
from app.models.appointment import Appointment

from app.schemas.prescription import (
    PrescriptionCreate,
    PrescriptionResponse
)

from app.core.dependencies import require_doctor

router = APIRouter(
    prefix="/prescriptions",
    tags=["Prescriptions"]
)
@router.post(
    "/create",
    response_model=PrescriptionResponse
)
def create_prescription(
    prescription: PrescriptionCreate,
    db: Session = Depends(get_db),
    doctor=Depends(require_doctor)
):

    appointment = db.query(
        Appointment
    ).filter(
        Appointment.id == prescription.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    if appointment.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Complete appointment first"
        )

    new_prescription = Prescription(
        appointment_id=prescription.appointment_id,
        medicine_name=prescription.medicine_name,
        dosage=prescription.dosage,
        instructions=prescription.instructions
    )

    db.add(new_prescription)

    db.commit()

    db.refresh(new_prescription)

    return new_prescription
@router.get(
    "/appointment/{appointment_id}",
    response_model=list[PrescriptionResponse]
)
def get_prescriptions(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    return db.query(
        Prescription
    ).filter(
        Prescription.appointment_id == appointment_id
    ).all()
@router.get(
    "/appointment/{appointment_id}",
    response_model=list[PrescriptionResponse]
)
def get_prescriptions(
    appointment_id: int,
    db: Session = Depends(get_db)
):
    return db.query(
        Prescription
    ).filter(
        Prescription.appointment_id == appointment_id
    ).all()
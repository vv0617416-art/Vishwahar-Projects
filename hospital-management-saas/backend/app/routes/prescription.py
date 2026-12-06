from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
)

from app.db.database import get_db

from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.prescription import Prescription

from app.schemas.prescription import (
    PrescriptionCreate,
    PrescriptionUpdate,
)

from app.core.deps import get_current_user

router = APIRouter(
    prefix="/prescriptions",
    tags=["Prescriptions"],
)




@router.post("/")
def create_prescription(
    prescription: PrescriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Doctor",
        "Hospital Admin",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    patient = db.query(Patient).filter(
        Patient.id == prescription.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    doctor = db.query(Doctor).filter(
        Doctor.id == prescription.doctor_id
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor not found"
        )

    new_prescription = Prescription(
        hospital_id=prescription.hospital_id,
        patient_id=prescription.patient_id,
        doctor_id=prescription.doctor_id,
        medicine_name=prescription.medicine_name,
        dosage=prescription.dosage,
        instructions=prescription.instructions,
    )

    db.add(new_prescription)
    db.commit()
    db.refresh(new_prescription)

    return new_prescription




@router.get("/")
def get_prescriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Super Admin",
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Pharmacist",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view prescriptions"
        )

    return db.query(Prescription).all()



@router.get("/my")
def get_my_prescriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only patients can access"
        )

    patient = db.query(Patient).filter(
        Patient.email == current_user.email
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    prescriptions = db.query(Prescription).filter(
        Prescription.patient_id == patient.id
    ).all()

    return prescriptions




@router.get("/{prescription_id}")
def get_prescription(
    prescription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Super Admin",
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Pharmacist",
        "Patient",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    prescription = db.query(Prescription).filter(
        Prescription.id == prescription_id
    ).first()

    if not prescription:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found"
        )

    return prescription




@router.put("/{prescription_id}")
def update_prescription(
    prescription_id: int,
    prescription: PrescriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Doctor",
        "Hospital Admin",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    db_prescription = db.query(Prescription).filter(
        Prescription.id == prescription_id
    ).first()

    if not db_prescription:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found"
        )

    db_prescription.medicine_name = prescription.medicine_name
    db_prescription.dosage = prescription.dosage
    db_prescription.instructions = prescription.instructions

    db.commit()
    db.refresh(db_prescription)

    return db_prescription




@router.delete("/{prescription_id}")
def delete_prescription(
    prescription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Doctor",
        "Hospital Admin",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    prescription = db.query(Prescription).filter(
        Prescription.id == prescription_id
    ).first()

    if not prescription:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found"
        )

    db.delete(prescription)
    db.commit()

    return {
        "message": "Prescription deleted successfully"
    }




@router.get("/{prescription_id}/pdf")
def download_prescription_pdf(
    prescription_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    allowed_roles = [
        "Super Admin",
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Pharmacist",
        "Patient",
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    prescription = db.query(Prescription).filter(
        Prescription.id == prescription_id
    ).first()

    if not prescription:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found"
        )

    buffer = BytesIO()

    doc = SimpleDocTemplate(buffer)

    styles = getSampleStyleSheet()

    elements = []

    elements.append(
        Paragraph(
            "<b>Prescription</b>",
            styles["Title"],
        )
    )

    elements.append(
        Paragraph(
            f"Prescription ID : {prescription.id}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Hospital ID : {prescription.hospital_id}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Patient ID : {prescription.patient_id}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Doctor ID : {prescription.doctor_id}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Medicine : {prescription.medicine_name}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Dosage : {prescription.dosage}",
            styles["Normal"],
        )
    )

    elements.append(
        Paragraph(
            f"Instructions : {prescription.instructions}",
            styles["Normal"],
        )
    )

    doc.build(elements)

    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f"attachment; filename=prescription_{prescription.id}.pdf"
        },
    )
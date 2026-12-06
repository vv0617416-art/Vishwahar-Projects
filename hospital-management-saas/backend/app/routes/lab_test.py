from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    BackgroundTasks
)

from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.lab_test import LabTest
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.lab_test import (
    LabTestCreate,
    LabTestRequest,
    LabTestUpdate,
    LabTestResponse
)

from app.core.deps import get_current_user
from app.utils.email import send_email_sync



import os

from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)

from reportlab.lib.styles import (
    getSampleStyleSheet
)

router = APIRouter(
    prefix="/lab-tests",
    tags=["Lab Tests"]
)


@router.post(
    "/",
    response_model=LabTestResponse
)
def create_lab_test(
    lab_test: LabTestCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Lab Technician":
        raise HTTPException(
            status_code=403,
            detail="Only Lab Technician can create lab tests"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == lab_test.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    if lab_test.hospital_id != current_user.hospital_id:
        raise HTTPException(
            status_code=403,
            detail="Cannot create lab test for another hospital"
        )

    patient = db.query(Patient).filter(
        Patient.id == lab_test.patient_id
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
        Doctor.id == lab_test.doctor_id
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
    

    new_lab_test = LabTest(
        hospital_id=lab_test.hospital_id,
        patient_id=lab_test.patient_id,
        doctor_id=lab_test.doctor_id,
        test_name=lab_test.test_name,
        test_result=lab_test.test_result,
        status=lab_test.status
    )

    db.add(new_lab_test)
    db.commit()
    db.refresh(new_lab_test)

 

    background_tasks.add_task(
        send_email_sync,
        subject="Lab Report Uploaded",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your Lab Report has been uploaded.\n\n"
            f"Doctor : {doctor.full_name}\n"
            f"Test : {lab_test.test_name}\n"
            f"Result : {lab_test.test_result}\n"
            f"Status : {lab_test.status}\n\n"
            f"Thank you."
        )
    )

    return new_lab_test


@router.post(
    "/request",
    response_model=LabTestResponse
)
def request_lab_test(
    lab_test: LabTestRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Doctor":
        raise HTTPException(
            status_code=403,
            detail="Only Doctor can request lab tests"
        )

    patient = db.query(Patient).filter(
        Patient.id == lab_test.patient_id
    ).first()

    if not patient:
        raise HTTPException(
            status_code=404,
            detail="Patient not found"
        )

    doctor = db.query(Doctor).filter(
        Doctor.email == current_user.email
    ).first()

    if not doctor:
        raise HTTPException(
            status_code=404,
            detail="Doctor profile not found"
        )

    new_lab_test = LabTest(
        hospital_id=current_user.hospital_id,
        patient_id=patient.id,
        doctor_id=doctor.id,
        test_name=lab_test.test_name,
        test_result="Pending",
        status="Requested"
    )

    db.add(new_lab_test)
    db.commit()
    db.refresh(new_lab_test)

    background_tasks.add_task(
        send_email_sync,
        subject="Lab Test Requested",
        email=patient.email,
        body=(
            f"Hello {patient.full_name},\n\n"
            f"Your doctor has requested a lab test.\n\n"
            f"Doctor : {doctor.full_name}\n"
            f"Test : {lab_test.test_name}\n\n"
            f"Please visit the laboratory."
        )
    )

    return new_lab_test


@router.get(
    "/my",
    response_model=list[LabTestResponse]
)
def get_my_lab_tests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Patient":
        raise HTTPException(
            status_code=403,
            detail="Only Patient can view their lab tests"
        )

    

    return db.query(LabTest).filter(
        LabTest.hospital_id == current_user.hospital_id
    ).all()




@router.get(
    "/",
    response_model=list[LabTestResponse]
)
def get_lab_tests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Lab Technician",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view lab tests"
        )

  

    return db.query(LabTest).filter(
        LabTest.hospital_id == current_user.hospital_id
    ).all()




@router.get(
    "/{lab_test_id}",
    response_model=LabTestResponse
)
def get_lab_test(
    lab_test_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Lab Technician",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view lab test"
        )

    lab_test = db.query(LabTest).filter(
        LabTest.id == lab_test_id,
        LabTest.hospital_id == current_user.hospital_id
    ).first()

    if not lab_test:
        raise HTTPException(
            status_code=404,
            detail="Lab test not found"
        )

    return lab_test



@router.put(
    "/{lab_test_id}",
    response_model=LabTestResponse
)
def update_lab_test(
    lab_test_id: int,
    lab_test: LabTestUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Lab Technician":
        raise HTTPException(
            status_code=403,
            detail="Only Lab Technician can update lab tests"
        )

    db_lab_test = db.query(LabTest).filter(
        LabTest.id == lab_test_id,
        LabTest.hospital_id == current_user.hospital_id
    ).first()

    if not db_lab_test:
        raise HTTPException(
            status_code=404,
            detail="Lab test not found"
        )

    db_lab_test.test_name = lab_test.test_name
    db_lab_test.test_result = lab_test.test_result
    db_lab_test.status = lab_test.status

    db.commit()
    db.refresh(db_lab_test)

    return db_lab_test




@router.delete("/{lab_test_id}")
def delete_lab_test(
    lab_test_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "Lab Technician":
        raise HTTPException(
            status_code=403,
            detail="Only Lab Technician can delete lab tests"
        )

    lab_test = db.query(LabTest).filter(
        LabTest.id == lab_test_id,
        LabTest.hospital_id == current_user.hospital_id
    ).first()

    if not lab_test:
        raise HTTPException(
            status_code=404,
            detail="Lab test not found"
        )

    db.delete(lab_test)
    db.commit()

    return {
        "message": "Lab test deleted successfully"
    }


@router.get("/pdf/{lab_test_id}")
def download_lab_report(
    lab_test_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    allowed_roles = [
        "Hospital Admin",
        "Doctor",
        "Receptionist",
        "Lab Technician",
        "Patient"
    ]

    if current_user.role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    lab_test = db.query(LabTest).filter(
        LabTest.id == lab_test_id
    ).first()

    if not lab_test:
        raise HTTPException(
            status_code=404,
            detail="Lab Test not found"
        )

    patient = db.query(Patient).filter(
        Patient.id == lab_test.patient_id
    ).first()

    doctor = db.query(Doctor).filter(
        Doctor.id == lab_test.doctor_id
    ).first()

    hospital = db.query(Hospital).filter(
        Hospital.id == lab_test.hospital_id
    ).first()

    

    pdf_file = f"lab_report_{lab_test.id}.pdf"

    styles = getSampleStyleSheet()

    doc = SimpleDocTemplate(pdf_file)

    elements = []

    elements.append(
        Paragraph(
            "<b>Hospital Lab Report</b>",
            styles["Title"]
        )
    )

    elements.append(Spacer(1, 20))

    elements.append(
        Paragraph(
            f"<b>Hospital :</b> {hospital.hospital_name}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Patient :</b> {patient.full_name}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Doctor :</b> {doctor.full_name}",
            styles["Normal"]
        )
    )
    elements.append(
        Paragraph(
            f"<b>Test :</b> {lab_test.test_name}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Result :</b> {lab_test.test_result}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Status :</b> {lab_test.status}",
            styles["Normal"]
        )
    )

    elements.append(Spacer(1, 20))

    elements.append(
        Paragraph(
            "Generated by Hospital Management SaaS",
            styles["Italic"]
        )
    )

    doc.build(elements)

    return FileResponse(
        path=pdf_file,
        filename=f"Lab_Report_{patient.full_name}.pdf",
        media_type="application/pdf"
    )
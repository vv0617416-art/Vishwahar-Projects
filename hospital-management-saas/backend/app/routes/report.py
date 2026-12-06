from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.report import (
    RevenueReportResponse,
    AppointmentReportResponse,
    PatientReportResponse,
    DoctorReportResponse,
)

from app.services.report_service import (
    get_revenue_report,
    get_appointment_report,
    get_patient_report,
    get_doctor_report,
)
from fastapi.responses import StreamingResponse

from app.utils.pdf_generator import create_pdf
router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)




@router.get(
    "/revenue",
    response_model=RevenueReportResponse,
)
def revenue_report(
    db: Session = Depends(get_db),
):
    return get_revenue_report(db)




@router.get(
    "/appointments",
    response_model=AppointmentReportResponse,
)
def appointment_report(
    db: Session = Depends(get_db),
):
    return get_appointment_report(db)



@router.get(
    "/patients",
    response_model=PatientReportResponse,
)
def patient_report(
    db: Session = Depends(get_db),
):
    return get_patient_report(db)




@router.get(
    "/doctors",
    response_model=DoctorReportResponse,
)
def doctor_report(
    db: Session = Depends(get_db),
):
    return get_doctor_report(db)


@router.get("/revenue/pdf")
def revenue_pdf(
    db: Session = Depends(get_db),
):
    data = get_revenue_report(db)

    pdf = create_pdf(
        "Revenue Report",
        data,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=revenue_report.pdf"
        },
    )




@router.get("/appointments/pdf")
def appointment_pdf(
    db: Session = Depends(get_db),
):
    data = get_appointment_report(db)

    pdf = create_pdf(
        "Appointment Report",
        data,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=appointment_report.pdf"
        },
    )




@router.get("/patients/pdf")
def patient_pdf(
    db: Session = Depends(get_db),
):
    data = get_patient_report(db)

    pdf = create_pdf(
        "Patient Report",
        data,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=patient_report.pdf"
        },
    )




@router.get("/doctors/pdf")
def doctor_pdf(
    db: Session = Depends(get_db),
):
    data = get_doctor_report(db)

    pdf = create_pdf(
        "Doctor Report",
        data,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=doctor_report.pdf"
        },
    )
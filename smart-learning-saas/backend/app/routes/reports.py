from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.user import User
from app.models.organization import Organization
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.payment import Payment
from app.models.certificate import Certificate
from fastapi.responses import StreamingResponse

from app.core.pdf_report import generate_report
from app.schemas.reports import (
    StudentReportResponse,
    CourseReportResponse,
    PaymentReportResponse,
    CertificateReportResponse,
    DashboardSummaryResponse,
)

from app.core.permissions import require_role

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)



@router.get("/students", response_model=list[StudentReportResponse])
def student_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    students = (
        db.query(User, Organization)
        .join(
            Organization,
            User.organization_id == Organization.id
        )
        .filter(User.role == "student")
        .all()
    )

    report = []

    for user, organization in students:
        report.append(
            StudentReportResponse(
                id=user.id,
                full_name=user.full_name,
                email=user.email,
                organization=organization.organization_name,
                role=user.role,
            )
        )

    return report



@router.get("/courses", response_model=list[CourseReportResponse])
def course_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    courses = db.query(Course).all()

    report = []

    for course in courses:
        report.append(
            CourseReportResponse(
                id=course.id,
                title=course.title,
                instructor=course.instructor,
                price=course.price,
            )
        )

    return report



@router.get("/payments", response_model=list[PaymentReportResponse])
def payment_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    payments = db.query(Payment).all()

    report = []

    for payment in payments:
        report.append(
            PaymentReportResponse(
                id=payment.id,
                student_id=payment.student_id,
                course_id=payment.course_id,
                amount=payment.amount,
                payment_status=payment.payment_status,
            )
        )

    return report



@router.get("/certificates", response_model=list[CertificateReportResponse])
def certificate_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    certificates = db.query(Certificate).all()

    report = []

    for certificate in certificates:
        report.append(
            CertificateReportResponse(
                id=certificate.id,
                student_id=certificate.student_id,
                course_id=certificate.course_id,
                certificate_number=certificate.certificate_number,
            )
        )

    return report



@router.get(
    "/dashboard-summary",
    response_model=DashboardSummaryResponse
)
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    total_students = db.query(User).filter(
        User.role == "student"
    ).count()

    total_instructors = db.query(User).filter(
        User.role == "instructor"
    ).count()

    total_courses = db.query(Course).count()

    total_enrollments = db.query(Enrollment).count()

    total_payments = db.query(Payment).filter(
        Payment.payment_status == "completed"
    ).count()

    total_certificates = db.query(Certificate).count()

    total_revenue = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.payment_status == "completed"
        )
        .scalar()
    )

    return DashboardSummaryResponse(
        total_students=total_students,
        total_instructors=total_instructors,
        total_courses=total_courses,
        total_enrollments=total_enrollments,
        total_payments=total_payments,
        total_certificates=total_certificates,
        total_revenue=total_revenue,
    )

@router.get("/students/pdf")
def student_report_pdf(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    students = (
        db.query(User, Organization)
        .join(
            Organization,
            User.organization_id == Organization.id
        )
        .filter(User.role == "student")
        .all()
    )

    rows = []

    for user, organization in students:
        rows.append(
            f"""
            ID : {user.id}<br/>
            Name : {user.full_name}<br/>
            Email : {user.email}<br/>
            Organization : {organization.organization_name}<br/>
            Role : {user.role}<br/><br/>
            """
        )

    pdf = generate_report(
        "Student Report",
        rows,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=student_report.pdf"
        },
    )

@router.get("/courses/pdf")
def course_report_pdf(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    courses = db.query(Course).all()

    rows = []

    for course in courses:
        rows.append(
            f"""
            Course : {course.title}<br/>
            Instructor : {course.instructor}<br/>
            Price : ₹{course.price}<br/><br/>
            """
        )

    pdf = generate_report(
        "Course Report",
        rows,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=course_report.pdf"
        },
    )

@router.get("/payments/pdf")
def payment_report_pdf(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    payments = db.query(Payment).all()

    rows = []

    for payment in payments:
        rows.append(
            f"""
            Payment ID : {payment.id}<br/>
            Student ID : {payment.student_id}<br/>
            Course ID : {payment.course_id}<br/>
            Amount : ₹{payment.amount}<br/>
            Status : {payment.payment_status}<br/>
            Transaction ID : {payment.transaction_id}<br/><br/>
            """
        )

    pdf = generate_report(
        "Payment Report",
        rows,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=payment_report.pdf"
        },
    )

@router.get("/certificates/pdf")
def certificate_report_pdf(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    certificates = db.query(Certificate).all()

    rows = []

    for certificate in certificates:
        rows.append(
            f"""
            Certificate ID : {certificate.id}<br/>
            Student ID : {certificate.student_id}<br/>
            Course ID : {certificate.course_id}<br/>
            Certificate Number : {certificate.certificate_number}<br/>
            Issued At : {certificate.issued_at}<br/><br/>
            """
        )

    pdf = generate_report(
        "Certificate Report",
        rows,
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=certificate_report.pdf"
        },
    )
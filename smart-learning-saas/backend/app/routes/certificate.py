from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.certificate import Certificate
from app.models.course import Course
from app.models.user import User
from app.models.quiz_attempt import QuizAttempt
from app.models.assignment import Assignment
from app.models.assignment_submission import AssignmentSubmission

from app.schemas.certificate import (
    CertificateCreate,
    CertificateResponse,
)
from fastapi.responses import StreamingResponse

from app.core.certificate_pdf import generate_certificate_pdf
from app.routes.auth import get_current_user
from app.core.permissions import require_role
from app.core.email import send_email

router = APIRouter(
    prefix="/certificates",
    tags=["Certificates"],
)


@router.post("/", response_model=CertificateResponse)
def create_certificate(
    certificate: CertificateCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    student = db.query(User).filter(
        User.id == certificate.student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    course = db.query(Course).filter(
        Course.id == certificate.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    existing_certificate = db.query(Certificate).filter(
        Certificate.student_id == certificate.student_id,
        Certificate.course_id == certificate.course_id
    ).first()

    if existing_certificate:
        raise HTTPException(
            status_code=400,
            detail="Certificate already generated"
        )

    certificate_number = (
        f"CERT-{datetime.now().year}-"
        f"{certificate.student_id:03d}"
        f"{certificate.course_id:03d}"
    )

    db_certificate = Certificate(
        student_id=certificate.student_id,
        course_id=certificate.course_id,
        certificate_number=certificate_number,
    )

    db.add(db_certificate)
    db.commit()
    db.refresh(db_certificate)

    background_tasks.add_task(
        send_email,
        recipients=[student.email],
        subject="Course Certificate Generated",
        body=f"""
        <h2>Congratulations {student.full_name}!</h2>

        <p>Your course completion certificate has been generated successfully.</p>

        <p><b>Course:</b> {course.title}</p>
        <p><b>Certificate Number:</b> {db_certificate.certificate_number}</p>

        <p>Please log in to your account to view or download your certificate.</p>

        <br>

        <p>Regards,</p>
        <p>Smart Learning SaaS Team</p>
        """
    )

    return db_certificate


@router.get("/")
def get_certificates(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor", "student"])),
):
    if current_user.role == "student":
        certificates = (
            db.query(Certificate)
            .filter(Certificate.student_id == current_user.id)
            .all()
        )
    else:
        certificates = db.query(Certificate).all()

    result = []

    for certificate in certificates:
        course = (
            db.query(Course)
            .filter(Course.id == certificate.course_id)
            .first()
        )

        result.append({
            "id": certificate.id,
            "student_id": certificate.student_id,
            "course_id": certificate.course_id,
            "certificate_number": certificate.certificate_number,
            "course": course.title if course else "-",
            "issued_at": certificate.issued_at,
            "grade": "-",
        })

    return result


@router.get("/{certificate_id}", response_model=CertificateResponse)
def get_certificate(
    certificate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor", "student"])),
):
    certificate = db.query(Certificate).filter(
        Certificate.id == certificate_id
    ).first()

    if not certificate:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found"
        )

    return certificate


@router.delete("/{certificate_id}")
def delete_certificate(
    certificate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    certificate = db.query(Certificate).filter(
        Certificate.id == certificate_id
    ).first()

    if not certificate:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found"
        )

    db.delete(certificate)
    db.commit()

    return {
        "message": "Certificate deleted successfully"
    }


@router.get("/verify/{certificate_number}")
def verify_certificate(
    certificate_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor", "student"])),
):
    certificate = db.query(Certificate).filter(
        Certificate.certificate_number == certificate_number
    ).first()

    if not certificate:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found"
        )

    return {
        "valid": True,
        "certificate_id": certificate.id,
        "certificate_number": certificate.certificate_number,
        "student_id": certificate.student_id,
        "course_id": certificate.course_id,
        "issued_at": certificate.issued_at
    }


@router.get("/student/{student_id}", response_model=list[CertificateResponse])
def get_student_certificates(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor", "student"])),
):
    student = db.query(User).filter(
        User.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    certificates = db.query(Certificate).filter(
        Certificate.student_id == student_id
    ).all()

    return certificates


@router.post("/auto-generate/{student_id}/{course_id}", response_model=CertificateResponse)
def auto_generate_certificate(
    student_id: int,
    course_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    student = db.query(User).filter(
        User.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    existing = db.query(Certificate).filter(
        Certificate.student_id == student_id,
        Certificate.course_id == course_id
    ).first()

    if existing:
        return existing

    quiz_attempt = db.query(QuizAttempt).filter(
        QuizAttempt.student_id == student_id,
        QuizAttempt.course_id == course_id,
        QuizAttempt.score >= 50
    ).first()

    if not quiz_attempt:
        raise HTTPException(
            status_code=400,
            detail="Quiz not passed"
        )

    assignment = (
        db.query(AssignmentSubmission)
        .join(
            Assignment,
            Assignment.id == AssignmentSubmission.assignment_id
        )
        .filter(
            AssignmentSubmission.student_id == student_id,
            Assignment.course_id == course_id
        )
        .first()
    )

    if not assignment:
        raise HTTPException(
            status_code=400,
            detail="Assignment not submitted"
        )

    certificate_number = (
        f"CERT-{datetime.now().year}-"
        f"{student_id:03d}{course_id:03d}"
    )

    certificate = Certificate(
        student_id=student_id,
        course_id=course_id,
        certificate_number=certificate_number,
    )

    db.add(certificate)
    db.commit()
    db.refresh(certificate)

    background_tasks.add_task(
        send_email,
        recipients=[student.email],
        subject="Course Certificate Generated",
        body=f"""
        <h2>Congratulations {student.full_name}!</h2>

        <p>Your certificate has been generated automatically.</p>

        <p><b>Course:</b> {course.title}</p>
        <p><b>Certificate Number:</b> {certificate.certificate_number}</p>

        <p>Please log in to your account to view or download your certificate.</p>

        <br>

        <p>Regards,</p>
        <p>Smart Learning SaaS Team</p>
        """
    )

    return certificate



@router.get("/{certificate_id}/download")
def download_certificate(
    certificate_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "student"])),
):
    certificate = (
        db.query(Certificate)
        .filter(Certificate.id == certificate_id)
        .first()
    )

    if not certificate:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found"
        )

    if (
        current_user.role == "student"
        and certificate.student_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Permission denied"
        )

    student = (
        db.query(User)
        .filter(User.id == certificate.student_id)
        .first()
    )

    course = (
        db.query(Course)
        .filter(Course.id == certificate.course_id)
        .first()
    )

    pdf = generate_certificate_pdf(
        student_name=student.full_name,
        course_name=course.title,
        certificate_number=certificate.certificate_number,
        issued_at=certificate.issued_at.strftime("%d-%m-%Y"),
    )

    return StreamingResponse(
        pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            f'attachment; filename="certificate_{certificate.certificate_number}.pdf"'
        },
    )
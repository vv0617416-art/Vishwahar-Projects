from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.user import User
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.assignment import Assignment
from app.models.certificate import Certificate
from app.models.payment import Payment
from app.models.quiz_attempt import QuizAttempt

from app.schemas.dashboard import (
    AdminDashboardResponse,
    StudentDashboardResponse,
)

from app.core.permissions import require_role

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/admin", response_model=AdminDashboardResponse)
def admin_dashboard(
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

    total_assignments = db.query(Assignment).count()

    total_certificates = db.query(Certificate).count()

    total_payments = db.query(Payment).filter(
        Payment.payment_status == "completed"
    ).count()

    total_revenue = (
        db.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.payment_status == "completed")
        .scalar()
    )

    return AdminDashboardResponse(
        total_students=total_students,
        total_instructors=total_instructors,
        total_courses=total_courses,
        total_enrollments=total_enrollments,
        total_assignments=total_assignments,
        total_certificates=total_certificates,
        total_payments=total_payments,
        total_revenue=total_revenue,
    )


@router.get("/student", response_model=StudentDashboardResponse)
def student_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    enrolled_courses = db.query(Enrollment).filter(
        Enrollment.student_id == current_user.id
    ).count()

    completed_courses = db.query(Certificate).filter(
        Certificate.student_id == current_user.id
    ).count()

    certificates_earned = completed_courses

    pending_assignments = (
        db.query(Assignment).count()
        - completed_courses
    )

    if pending_assignments < 0:
        pending_assignments = 0

    quiz_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.student_id == current_user.id
    ).count()

    return StudentDashboardResponse(
        enrolled_courses=enrolled_courses,
        completed_courses=completed_courses,
        certificates_earned=certificates_earned,
        pending_assignments=pending_assignments,
        quiz_attempts=quiz_attempts,
    )
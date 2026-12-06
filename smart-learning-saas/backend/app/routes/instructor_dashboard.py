from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.course import Course
from app.models.lesson import Lesson
from app.models.exam import Exam
from app.models.assignment import Assignment
from app.models.certificate import Certificate
from app.models.user import User

from app.schemas.instructor_dashboard import (
    InstructorDashboardResponse,
)

from app.core.permissions import require_role

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/instructor",
    response_model=InstructorDashboardResponse,
)
def instructor_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_role(["admin", "instructor"])
    ),
):
    total_courses = db.query(Course).count()

    total_lessons = db.query(Lesson).count()

    total_exams = db.query(Exam).count()

    total_students = (
        db.query(User)
        .filter(User.role == "student")
        .count()
    )

    total_assignments = db.query(Assignment).count()

    total_certificates = db.query(Certificate).count()

    return {
        "total_courses": total_courses,
        "total_lessons": total_lessons,
        "total_exams": total_exams,
        "total_students": total_students,
        "total_assignments": total_assignments,
        "total_certificates": total_certificates,
    }
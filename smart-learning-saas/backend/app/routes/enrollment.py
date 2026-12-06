from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.enrollment import Enrollment
from app.models.course import Course
from app.models.user import User

from app.schemas.enrollment import (
    EnrollmentCreate,
    EnrollmentResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role
from app.core.email import send_email

router = APIRouter(
    prefix="/enrollments",
    tags=["Enrollments"]
)



@router.post("/", response_model=EnrollmentResponse)
def enroll_course(
    enrollment: EnrollmentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    course = db.query(Course).filter(
        Course.id == enrollment.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    existing = (
        db.query(Enrollment)
        .filter(
            Enrollment.student_id == current_user.id,
            Enrollment.course_id == enrollment.course_id,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Already enrolled"
        )

    new_enrollment = Enrollment(
        student_id=current_user.id,
        course_id=enrollment.course_id,
    )

    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)

   
    background_tasks.add_task(
        send_email,
        recipients=[current_user.email],
        subject="Course Enrollment Successful",
        body=f"""
        <h2>Hello {current_user.full_name},</h2>

        <p>Your enrollment was successful.</p>

        <p><b>Course:</b> {course.title}</p>

        <p>Start learning and wish you all the best!</p>

        <br>

        <p>Thank you,</p>
        <p>Smart Learning SaaS Team</p>
        """
    )

    return new_enrollment



@router.get("/my-courses")
def my_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    enrollments = (
        db.query(Enrollment)
        .filter(
            Enrollment.student_id == current_user.id
        )
        .all()
    )

    result = []

    for enrollment in enrollments:
        course = (
            db.query(Course)
            .filter(Course.id == enrollment.course_id)
            .first()
        )

        if course:
            result.append({
                "id": enrollment.id,
                "course_id": course.id,
                "title": course.title,
                "description": course.description,
                "instructor": course.instructor,
                "duration": course.duration,
                "price": course.price,

                "image_url": course.image_url,

                "progress": 0,
                "status": "Enrolled",
            })

    return result



@router.get("/")
def get_all_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    enrollments = db.query(Enrollment).all()

    result = []

    for enrollment in enrollments:

        student = (
            db.query(User)
            .filter(User.id == enrollment.student_id)
            .first()
        )

        course = (
            db.query(Course)
            .filter(Course.id == enrollment.course_id)
            .first()
        )

        result.append(
            {
                "id": enrollment.id,
                "student_id": enrollment.student_id,
                "student_name": student.full_name if student else "-",
                "student_email": student.email if student else "-",
                "course_id": enrollment.course_id,
                "course_name": course.title if course else "-",
                "enrollment_date": enrollment.enrolled_at,
                "status": "Enrolled",
            }
        )

    return result
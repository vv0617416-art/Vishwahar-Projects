from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.enrollment import Enrollment
from app.models.course import Course
from app.models.subscription import Subscription
from app.schemas.course import EnrollmentOut, EnrollmentWithCourse
from app.core.deps import get_current_user, require_instructor
from app.models.user import User

router = APIRouter(prefix="/enrollments", tags=["Enrollments"])

FREE_LIMIT = 2  


def _get_user_plan(db: Session, user_id: int) -> str:
    """User-ன் current plan return பண்றது."""
    sub = db.query(Subscription).filter(
        Subscription.user_id == user_id,
        Subscription.status == "active",
    ).first()
    return sub.plan if sub else "free"


# ── USER — Enroll ─────────────────────────────────────────
@router.post("/{course_id}", response_model=EnrollmentOut, status_code=201)
def enroll(
    course_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    # Course exist check
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    # Already enrolled check
    existing = db.query(Enrollment).filter(
        Enrollment.user_id == user.id,
        Enrollment.course_id == course_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already enrolled in this course")

    # 🔒 Plan limit enforce (backend)
    plan = _get_user_plan(db, user.id)
    if plan == "free":
        count = db.query(Enrollment).filter(Enrollment.user_id == user.id).count()
        if count >= FREE_LIMIT:
            raise HTTPException(
                status_code=403,
                detail=f"Free plan allows max {FREE_LIMIT} enrollments. Upgrade to Pro for unlimited access.",
            )

    enrollment = Enrollment(user_id=user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


# ── USER — My Enrollments ─────────────────────────────────
@router.get("/me", response_model=List[EnrollmentWithCourse])
def my_enrollments(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return (
        db.query(Enrollment)
        .filter(Enrollment.user_id == user.id)
        .all()
    )


# ── USER — Unenroll ───────────────────────────────────────
@router.delete("/{course_id}", status_code=204)
def unenroll(
    course_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    enrollment = db.query(Enrollment).filter(
        Enrollment.user_id == user.id,
        Enrollment.course_id == course_id,
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    db.delete(enrollment)
    db.commit()


# ── ADMIN — All Enrollments ───────────────────────────────
@router.get("/", response_model=List[EnrollmentOut])
def all_enrollments(
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    return db.query(Enrollment).all()

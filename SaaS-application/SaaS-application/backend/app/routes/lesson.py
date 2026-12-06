from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.lesson import Lesson
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.user import User
from app.schemas.lesson import LessonCreate, LessonUpdate, LessonOut
from app.schemas.user import UserOut
from app.core.deps import get_current_user, require_instructor

router = APIRouter(prefix="/lessons", tags=["Lessons"])



@router.get("/course/{course_id}", response_model=List[LessonOut])
def get_course_lessons(
    course_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Return lessons for a course. Enrolled students see all; others see only free lessons."""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    lessons = db.query(Lesson).filter(Lesson.course_id == course_id).order_by(Lesson.order).all()

    if user.role == "instructor":
        return lessons

    enrolled = db.query(Enrollment).filter(
        Enrollment.user_id == user.id,
        Enrollment.course_id == course_id,
    ).first()

    if enrolled:
        return lessons
    # Not enrolled → only free lessons
    return [l for l in lessons if l.is_free]


# ── INSTRUCTOR — Create lesson ────────────────────────────

@router.post("/course/{course_id}", response_model=LessonOut, status_code=201)
def create_lesson(
    course_id: int,
    data: LessonCreate,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    lesson = Lesson(**data.model_dump(), course_id=course_id)
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return lesson


# ── INSTRUCTOR — Update lesson ────────────────────────────

@router.put("/{lesson_id}", response_model=LessonOut)
def update_lesson(
    lesson_id: int,
    data: LessonUpdate,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(lesson, field, value)

    db.commit()
    db.refresh(lesson)
    return lesson


# ── INSTRUCTOR — Delete lesson ────────────────────────────

@router.delete("/{lesson_id}", status_code=204)
def delete_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    db.delete(lesson)
    db.commit()


# ── INSTRUCTOR — See enrolled students for a course ───────

@router.get("/course/{course_id}/students", response_model=List[UserOut])
def get_enrolled_students(
    course_id: int,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    """Instructor: see all students enrolled in a specific course."""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    enrollments = db.query(Enrollment).filter(Enrollment.course_id == course_id).all()
    student_ids = [e.user_id for e in enrollments]
    students = db.query(User).filter(User.id.in_(student_ids)).all()
    return students

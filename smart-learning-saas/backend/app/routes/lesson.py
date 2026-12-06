from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.lesson import Lesson
from app.models.course import Course
from app.models.user import User
from app.schemas.lesson import LessonCreate, LessonResponse

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/lessons",
    tags=["Lessons"],
)


@router.post("/", response_model=LessonResponse)
def create_lesson(
    lesson: LessonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_lesson = Lesson(**lesson.model_dump())

    db.add(db_lesson)
    db.commit()
    db.refresh(db_lesson)

    return db_lesson


@router.get("/")
def get_lessons(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lessons = db.query(Lesson).all()

    result = []

    for lesson in lessons:
        course = (
            db.query(Course)
            .filter(Course.id == lesson.course_id)
            .first()
        )

        result.append({
            "id": lesson.id,
            "course_id": lesson.course_id,
            "title": lesson.title,
            "content": lesson.content,
            "video_url": lesson.video_url,
            "course": course.title if course else "-",
            "duration": course.duration if course else "-",
            "status": "Pending",
        })

    return result


@router.get("/{lesson_id}", response_model=LessonResponse)
def get_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    return lesson


@router.put("/{lesson_id}", response_model=LessonResponse)
def update_lesson(
    lesson_id: int,
    lesson: LessonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()

    if not db_lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    db_lesson.course_id = lesson.course_id
    db_lesson.title = lesson.title
    db_lesson.content = lesson.content
    db_lesson.video_url = lesson.video_url

    db.commit()
    db.refresh(db_lesson)

    return db_lesson


@router.delete("/{lesson_id}")
def delete_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()

    if not db_lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    db.delete(db_lesson)
    db.commit()

    return {
        "message": "Lesson deleted successfully"
    }
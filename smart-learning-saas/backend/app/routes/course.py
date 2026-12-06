from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.course import Course
from app.models.user import User
from app.schemas.course import (
    CourseCreate,
    CourseUpdate,
    CourseResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role
from fastapi import UploadFile, File
import cloudinary.uploader
router = APIRouter(
    prefix="/courses",
    tags=["Courses"],
)



@router.post("/", response_model=CourseResponse)
def create_course(
    course: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_course = Course(
        organization_id=course.organization_id,
        title=course.title,
        description=course.description,
        instructor=course.instructor,
        duration=course.duration,
        price=course.price,
        image_url=course.image_url,
    )

    db.add(db_course)
    db.commit()
    db.refresh(db_course)

    return db_course



@router.get("/", response_model=list[CourseResponse])
def get_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Course).all()



@router.get("/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    return course



@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not db_course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if course.organization_id is not None:
        db_course.organization_id = course.organization_id

    if course.title is not None:
        db_course.title = course.title

    if course.description is not None:
        db_course.description = course.description

    if course.instructor is not None:
        db_course.instructor = course.instructor

    if course.duration is not None:
        db_course.duration = course.duration

    if course.price is not None:
        db_course.price = course.price

    if course.image_url is not None:
        db_course.image_url = course.image_url

    db.commit()
    db.refresh(db_course)

    return db_course



@router.delete("/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not db_course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    db.delete(db_course)
    db.commit()

    return {
        "message": "Course deleted successfully"
    }

@router.post("/upload-image")
def upload_course_image(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder="course_images"
        )

        return {
            "message": "Course image uploaded successfully",
            "image_url": result["secure_url"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
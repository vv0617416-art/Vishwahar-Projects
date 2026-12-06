
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_role
from app.models.course import Course

from app.schemas.course import (
    CourseCreate,
    CourseUpdate,
    CourseResponse
)


router = APIRouter(
    prefix="/courses",
    tags=["Courses"]
)


# Create Course
@router.post("/", response_model=CourseResponse)
def create_course(
    course_data: CourseCreate,
    current_user: dict = Depends(
        require_role("Instructor")
    ),
    db: Session = Depends(get_db)
):
    new_course = Course(
        title=course_data.title,
        description=course_data.description,
        category=course_data.category,
        duration=course_data.duration,
        instructor_id=current_user["id"]
    )

    db.add(new_course)
    db.commit()
    db.refresh(new_course)

    return new_course


# View Courses
@router.get("/", response_model=list[CourseResponse])
def get_courses(
    search: Optional[str] = None,
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 10,
    current_user: dict = Depends(
        require_role("Student", "Instructor", "Admin")
    ),
    db: Session = Depends(get_db)
):
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Invalid pagination values"
        )

    query = db.query(Course)

    if current_user["role"] == "Student":
        query = query.filter(
            Course.is_published == True
        )

    elif current_user["role"] == "Instructor":
        query = query.filter(
            Course.instructor_id == current_user["id"]
        )

    if search:
        query = query.filter(
            Course.title.ilike(f"%{search}%")
        )

    if category:
        query = query.filter(
            Course.category == category
        )

    return query.order_by(
        Course.id.desc()
    ).offset(skip).limit(limit).all()


# Course Summary - Admin Only
@router.get("/summary")
def get_courses_summary(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin")
    )
):
    total_courses = db.query(Course).count()

    published_courses = db.query(Course).filter(
        Course.is_published == True
    ).count()

    unpublished_courses = db.query(Course).filter(
        Course.is_published == False
    ).count()

    return {
        "total_courses": total_courses,
        "published_courses": published_courses,
        "unpublished_courses": unpublished_courses
    }


# View Course Details
@router.get("/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    current_user: dict = Depends(
        require_role("Student", "Instructor", "Admin")
    ),
    db: Session = Depends(get_db)
):
    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if current_user["role"] == "Student":
        if not course.is_published:
            raise HTTPException(
                status_code=403,
                detail="This course is not published"
            )

    if current_user["role"] == "Instructor":
        if course.instructor_id != current_user["id"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot access this course"
            )

    return course


# Update Course - Instructor Only
@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    current_user: dict = Depends(
        require_role("Instructor")
    ),
    db: Session = Depends(get_db)
):
    course = db.query(Course).filter(
        Course.id == course_id,
        Course.instructor_id == current_user["id"]
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found or access denied"
        )

    update_data = course_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(course, key, value)

    db.commit()
    db.refresh(course)

    return course


# Publish Course - Admin and Instructor
@router.patch("/{course_id}/publish", response_model=CourseResponse)
def publish_course(
    course_id: int,
    current_user: dict = Depends(
        require_role("Admin", "Instructor")
    ),
    db: Session = Depends(get_db)
):
    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    # Instructor can publish only their own course
    if (
        current_user["role"] == "Instructor"
        and course.instructor_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot publish this course"
        )

    course.is_published = True

    db.commit()
    db.refresh(course)

    return course


# Unpublish Course - Admin and Instructor
@router.patch("/{course_id}/unpublish", response_model=CourseResponse)
def unpublish_course(
    course_id: int,
    current_user: dict = Depends(
        require_role("Admin", "Instructor")
    ),
    db: Session = Depends(get_db)
):
    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    # Instructor can unpublish only their own course
    if (
        current_user["role"] == "Instructor"
        and course.instructor_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot unpublish this course"
        )

    course.is_published = False

    db.commit()
    db.refresh(course)

    return course


# Delete Course - Instructor Only
@router.delete("/{course_id}")
def delete_course(
    course_id: int,
    current_user: dict = Depends(
        require_role("Instructor")
    ),
    db: Session = Depends(get_db)
):
    course = db.query(Course).filter(
        Course.id == course_id,
        Course.instructor_id == current_user["id"]
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found or access denied"
        )

    db.delete(course)
    db.commit()

    return {
        "message": "Course deleted successfully"
    }

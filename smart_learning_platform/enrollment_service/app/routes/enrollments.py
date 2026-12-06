
import httpx

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import require_role

from app.models.enrollment import Enrollment

from app.schemas.enrollment import EnrollmentResponse


router = APIRouter(
    prefix="/enrollments",
    tags=["Enrollments"]
)

security = HTTPBearer()


# --------------------------------------------------
# ADMIN - ENROLLMENT SUMMARY
# --------------------------------------------------

@router.get("/summary")
def get_enrollment_summary(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin")
    )
):
    total_enrollments = db.query(
        Enrollment
    ).count()

    enrolled_count = db.query(
        Enrollment
    ).filter(
        Enrollment.status == "Enrolled"
    ).count()

    completed_count = db.query(
        Enrollment
    ).filter(
        Enrollment.status == "Completed"
    ).count()

    return {
        "total_enrollments": total_enrollments,
        "enrolled_count": enrolled_count,
        "completed_count": completed_count
    }


# --------------------------------------------------
# ADMIN - GET ALL ENROLLMENTS
# --------------------------------------------------

@router.get(
    "/",
    response_model=list[EnrollmentResponse]
)
def get_all_enrollments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin")
    )
):
    enrollments = db.query(
        Enrollment
    ).order_by(
        Enrollment.id.desc()
    ).all()

    return enrollments


# --------------------------------------------------
# STUDENT - ENROLL IN COURSE
# --------------------------------------------------

@router.post(
    "/{course_id}",
    response_model=EnrollmentResponse
)
async def enroll_course(
    course_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(
        security
    ),
    current_user: dict = Depends(
        require_role("Student")
    ),
    db: Session = Depends(get_db)
):

    # Check existing enrollment
    existing_enrollment = db.query(
        Enrollment
    ).filter(
        Enrollment.student_id == current_user["id"],
        Enrollment.course_id == course_id
    ).first()

    if existing_enrollment:
        raise HTTPException(
            status_code=409,
            detail="You are already enrolled in this course"
        )

    # Verify course from Course Service
    headers = {
        "Authorization": f"Bearer {credentials.credentials}"
    }

    course_url = (
        f"{settings.COURSE_SERVICE_URL}/courses/{course_id}"
    )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:

            response = await client.get(
                course_url,
                headers=headers
            )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Course service is unavailable"
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if response.status_code == 403:
        raise HTTPException(
            status_code=400,
            detail="You cannot enroll in this course"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify course details"
        )

    course_data = response.json()

    # Check course publication
    if not course_data.get("is_published", False):
        raise HTTPException(
            status_code=400,
            detail="This course is not published"
        )

    # Create enrollment
    new_enrollment = Enrollment(
        student_id=current_user["id"],
        course_id=course_id,
        status="Enrolled"
    )

    try:
        db.add(new_enrollment)
        db.commit()
        db.refresh(new_enrollment)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Enrollment already exists"
        )

    return new_enrollment


# --------------------------------------------------
# STUDENT - GET MY ENROLLMENTS
# --------------------------------------------------

@router.get(
    "/my",
    response_model=list[EnrollmentResponse]
)
def get_my_enrollments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Student")
    )
):

    enrollments = db.query(
        Enrollment
    ).filter(
        Enrollment.student_id == current_user["id"]
    ).order_by(
        Enrollment.id.desc()
    ).all()

    return enrollments

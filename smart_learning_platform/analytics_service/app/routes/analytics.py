
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import httpx

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import require_role
from app.models.analytics import Analytics
from app.schemas.analytics import AnalyticsResponse


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

security = HTTPBearer()


# GENERATE COMPLETE ANALYTICS REPORT
@router.post("/generate", response_model=AnalyticsResponse)
async def generate_analytics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    headers = {
        "Authorization": f"Bearer {credentials.credentials}"
    }

    service_urls = {
        "auth": f"{settings.AUTH_SERVICE_URL}/auth/users/summary",
        "course": f"{settings.COURSE_SERVICE_URL}/courses/summary",
        "enrollment": f"{settings.ENROLLMENT_SERVICE_URL}/enrollments/summary",
        "assessment": f"{settings.ASSESSMENT_SERVICE_URL}/assessments/summary",
        "notification": f"{settings.NOTIFICATION_SERVICE_URL}/notifications/summary"
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:

            auth_response = await client.get(
                service_urls["auth"],
                headers=headers
            )

            course_response = await client.get(
                service_urls["course"],
                headers=headers
            )

            enrollment_response = await client.get(
                service_urls["enrollment"],
                headers=headers
            )

            assessment_response = await client.get(
                service_urls["assessment"],
                headers=headers
            )

            notification_response = await client.get(
                service_urls["notification"],
                headers=headers
            )

            responses = [
                auth_response,
                course_response,
                enrollment_response,
                assessment_response,
                notification_response
            ]

            for response in responses:
                response.raise_for_status()

            auth_data = auth_response.json()
            course_data = course_response.json()
            enrollment_data = enrollment_response.json()
            assessment_data = assessment_response.json()
            notification_data = notification_response.json()

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=(
                "A microservice returned an error: "
                f"{error.response.status_code}"
            )
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Unable to connect to one or more microservices"
        )

    report = Analytics(
        report_type="Overall Platform Analytics",

        total_users=auth_data["total_users"],
        total_students=auth_data["total_students"],
        total_instructors=auth_data["total_instructors"],

        total_courses=course_data["total_courses"],

        total_enrollments=enrollment_data["total_enrollments"],

        total_assessments=assessment_data["total_assessments"],
        total_submissions=assessment_data["total_submissions"],

        additional_data={
            "published_courses": course_data["published_courses"],
            "unpublished_courses": course_data["unpublished_courses"],

            "enrolled_count": enrollment_data["enrolled_count"],
            "completed_count": enrollment_data["completed_count"],

            "total_notifications": notification_data["total_notifications"],
            "sent_notifications": notification_data["sent_notifications"],
            "failed_notifications": notification_data["failed_notifications"],
            "pending_notifications": notification_data["pending_notifications"]
        }
    )

    try:
        db.add(report)
        db.commit()
        db.refresh(report)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save analytics report"
        )

    return report


# GET ALL ANALYTICS REPORTS
@router.get("/", response_model=list[AnalyticsResponse])
def get_all_analytics(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    reports = (
        db.query(Analytics)
        .order_by(Analytics.generated_at.desc())
        .all()
    )

    return reports


# GET ANALYTICS REPORT BY ID
@router.get("/{report_id}", response_model=AnalyticsResponse)
def get_analytics_by_id(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    report = db.query(Analytics).filter(
        Analytics.id == report_id
    ).first()

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Analytics report not found"
        )

    return report

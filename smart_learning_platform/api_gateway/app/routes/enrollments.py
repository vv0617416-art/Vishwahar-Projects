
from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.enrollment import (
    EnrollmentResponse,
    EnrollmentSummaryResponse
)


router = APIRouter(
    prefix="/enrollmentservice/enrollments",
    tags=["Enrollment Service"]
)

security = HTTPBearer()


# ENROLLMENT SUMMARY - ADMIN ONLY
@router.get(
    "/summary",
    response_model=EnrollmentSummaryResponse
)
async def get_enrollment_summary(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ENROLLMENT_SERVICE_URL,
        "/enrollments/summary"
    )


# ADMIN - GET ALL ENROLLMENTS
@router.get(
    "/",
    response_model=list[EnrollmentResponse]
)
async def get_all_enrollments(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ENROLLMENT_SERVICE_URL,
        "/enrollments/"
    )


# STUDENT ENROLLMENT
@router.post(
    "/{course_id}",
    response_model=EnrollmentResponse
)
async def enroll_course(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ENROLLMENT_SERVICE_URL,
        f"/enrollments/{course_id}"
    )


# VIEW MY ENROLLED COURSES
@router.get(
    "/my",
    response_model=list[EnrollmentResponse]
)
async def get_my_enrollments(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ENROLLMENT_SERVICE_URL,
        "/enrollments/my"
    )

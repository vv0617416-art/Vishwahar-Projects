
from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.assessment import (
    AssessmentCreate,
    AssessmentAdminResponse,
    AssessmentStudentResponse,
    AssessmentSubmit,
    SubmissionResponse,
    AssessmentSummaryResponse
)


router = APIRouter(
    prefix="/assessmentservice/assessments",
    tags=["Assessment Service"]
)

security = HTTPBearer()


# ADMIN - ASSESSMENT SUMMARY
@router.get(
    "/summary",
    response_model=AssessmentSummaryResponse
)
async def get_assessment_summary(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ASSESSMENT_SERVICE_URL,
        "/assessments/summary"
    )


# ADMIN - GET ALL ASSESSMENTS
@router.get(
    "/",
    response_model=list[AssessmentAdminResponse]
)
async def get_all_assessments(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ASSESSMENT_SERVICE_URL,
        "/assessments/"
    )


# INSTRUCTOR - CREATE ASSESSMENT
@router.post(
    "/",
    response_model=AssessmentAdminResponse,
    status_code=201
)
async def create_assessment(
    data: AssessmentCreate,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ASSESSMENT_SERVICE_URL,
        "/assessments/"
    )


# STUDENT - GET COURSE ASSESSMENTS
@router.get(
    "/course/{course_id}",
    response_model=list[AssessmentStudentResponse]
)
async def get_course_assessments(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ASSESSMENT_SERVICE_URL,
        f"/assessments/course/{course_id}"
    )


# STUDENT - SUBMIT ASSESSMENT
@router.post(
    "/{assessment_id}/submit",
    response_model=SubmissionResponse,
    status_code=201
)
async def submit_assessment(
    assessment_id: int,
    data: AssessmentSubmit,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ASSESSMENT_SERVICE_URL,
        f"/assessments/{assessment_id}/submit"
    )

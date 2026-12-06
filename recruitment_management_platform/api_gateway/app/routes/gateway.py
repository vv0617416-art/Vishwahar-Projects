from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Any
import httpx

from app.core.config import (
    AUTH_SERVICE_URL,
    JOB_SERVICE_URL,
    APPLICATION_SERVICE_URL,
    MATCHING_SERVICE_URL,
    INTERVIEW_SERVICE_URL,
)

from app.schemas import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    JobCreate,
    JobUpdate,
    JobStatusUpdate,
    JobResponse,
    ApplicationCreate,
    ApplicationStatusUpdate,
    ApplicationResponse,
    ProfileUpdate,
    ProfileResponse,
    MatchResponse,
    InterviewCreate,
    InterviewReschedule,
    InterviewResponse,
    NotificationResponse,
)

router = APIRouter()

bearer = HTTPBearer(auto_error=False)


# =========================
# COMMON FORWARD FUNCTION
# =========================

async def forward(
    request: Request,
    base_url: str,
    target_path: str,
    credentials: HTTPAuthorizationCredentials | None = None,
):
    headers = {}

    if credentials:
        headers["Authorization"] = f"Bearer {credentials.credentials}"

    content_type = request.headers.get("content-type")
    if content_type:
        headers["Content-Type"] = content_type

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            result = await client.request(
                method=request.method,
                url=f"{base_url.rstrip('/')}/{target_path.lstrip('/')}",
                params=request.query_params,
                headers=headers,
                content=body if body else None,
            )

        excluded_headers = {
            "content-encoding",
            "transfer-encoding",
            "connection",
            "content-length",
        }

        response_headers = {
            key: value
            for key, value in result.headers.items()
            if key.lower() not in excluded_headers
        }

        return Response(
            content=result.content,
            status_code=result.status_code,
            headers=response_headers,
        )

    except httpx.RequestError:
        return Response(
            content='{"detail":"Target service is unavailable"}',
            status_code=502,
            media_type="application/json",
        )


# =========================
# AUTH SERVICE - 6 ENDPOINTS
# =========================

@router.post(
    "/auth/register",
    response_model=UserResponse,
    status_code=201,
    tags=["Authentication"],
)
async def register(
    data: UserRegister,
    request: Request,
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/register",
    )


@router.post(
    "/auth/login",
    response_model=TokenResponse,
    tags=["Authentication"],
)
async def login(
    data: UserLogin,
    request: Request,
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/login",
    )


@router.get(
    "/auth/me",
    response_model=UserResponse,
    tags=["Authentication"],
)
async def get_me(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/me",
        credentials,
    )


@router.get(
    "/auth/admin-check",
    tags=["Authentication"],
)
async def admin_check(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/admin-check",
        credentials,
    )


@router.get(
    "/auth/recruiter-check",
    tags=["Authentication"],
)
async def recruiter_check(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/recruiter-check",
        credentials,
    )


# Admin - Get All Users
@router.get(
    "/auth/users",
    response_model=list[UserResponse],
    tags=["Authentication"],
)
async def get_all_users(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        AUTH_SERVICE_URL,
        "/auth/users",
        credentials,
    )


# =========================
# JOB SERVICE - 6 ENDPOINTS
# =========================

@router.get(
    "/jobs/",
    response_model=list[JobResponse],
    tags=["Jobs"],
)
async def list_jobs(
    request: Request,
    search: str | None = None,
    location: str | None = None,
    skip: int = 0,
    limit: int = 10,
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        "/jobs/",
    )


@router.post(
    "/jobs/",
    response_model=JobResponse,
    status_code=201,
    tags=["Jobs"],
)
async def create_job(
    data: JobCreate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        "/jobs/",
        credentials,
    )


@router.get(
    "/jobs/manage",
    response_model=list[JobResponse],
    tags=["Jobs"],
)
async def manage_jobs(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        "/jobs/manage",
        credentials,
    )


@router.get(
    "/jobs/{job_id}",
    response_model=JobResponse,
    tags=["Jobs"],
)
async def get_job(
    job_id: int,
    request: Request,
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        f"/jobs/{job_id}",
    )


@router.put(
    "/jobs/{job_id}",
    response_model=JobResponse,
    tags=["Jobs"],
)
async def update_job(
    job_id: int,
    data: JobUpdate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        f"/jobs/{job_id}",
        credentials,
    )


@router.patch(
    "/jobs/{job_id}/status",
    response_model=JobResponse,
    tags=["Jobs"],
)
async def update_job_status(
    job_id: int,
    data: JobStatusUpdate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        JOB_SERVICE_URL,
        f"/jobs/{job_id}/status",
        credentials,
    )


# =========================
# APPLICATION SERVICE - 4 ENDPOINTS
# =========================

@router.post(
    "/applications/",
    response_model=ApplicationResponse,
    status_code=201,
    tags=["Applications"],
)
async def apply_job(
    data: ApplicationCreate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        "/applications/",
        credentials,
    )


@router.get(
    "/applications/my",
    response_model=list[ApplicationResponse],
    tags=["Applications"],
)
async def my_applications(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        "/applications/my",
        credentials,
    )


@router.get(
    "/applications/",
    response_model=list[ApplicationResponse],
    tags=["Applications"],
)
async def all_applications(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        "/applications/",
        credentials,
    )


@router.patch(
    "/applications/{application_id}/status",
    response_model=ApplicationResponse,
    tags=["Applications"],
)
async def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        f"/applications/{application_id}/status",
        credentials,
    )


# =========================
# PROFILE ENDPOINTS - 2
# =========================

@router.get(
    "/profiles/me",
    response_model=ProfileResponse,
    tags=["Candidate Profiles"],
)
async def get_profile(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        "/profiles/me",
        credentials,
    )


@router.put(
    "/profiles/me",
    response_model=ProfileResponse,
    tags=["Candidate Profiles"],
)
async def update_profile(
    data: ProfileUpdate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        APPLICATION_SERVICE_URL,
        "/profiles/me",
        credentials,
    )


# =========================
# MATCHING SERVICE - 1 ENDPOINT
# =========================

@router.get(
    "/matching/jobs/{job_id}/me",
    response_model=MatchResponse,
    tags=["Skill Matching"],
)
async def match_my_skills(
    job_id: int,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        MATCHING_SERVICE_URL,
        f"/matching/jobs/{job_id}/me",
        credentials,
    )


# =========================
# INTERVIEW SERVICE - 5 ENDPOINTS
# =========================

@router.post(
    "/interviews/",
    response_model=InterviewResponse,
    status_code=201,
    tags=["Interviews"],
)
async def schedule_interview(
    data: InterviewCreate,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        "/interviews/",
        credentials,
    )


@router.get(
    "/interviews/my",
    response_model=list[InterviewResponse],
    tags=["Interviews"],
)
async def my_interviews(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        "/interviews/my",
        credentials,
    )


@router.get(
    "/interviews/",
    response_model=list[InterviewResponse],
    tags=["Interviews"],
)
async def managed_interviews(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        "/interviews/",
        credentials,
    )


@router.patch(
    "/interviews/{interview_id}/reschedule",
    response_model=InterviewResponse,
    tags=["Interviews"],
)
async def reschedule_interview(
    interview_id: int,
    data: InterviewReschedule,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        f"/interviews/{interview_id}/reschedule",
        credentials,
    )


@router.patch(
    "/interviews/{interview_id}/cancel",
    response_model=InterviewResponse,
    tags=["Interviews"],
)
async def cancel_interview(
    interview_id: int,
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        f"/interviews/{interview_id}/cancel",
        credentials,
    )


# =========================
# NOTIFICATION SERVICE - 1 ENDPOINT
# =========================

@router.get(
    "/notifications/my",
    response_model=list[NotificationResponse],
    tags=["Notifications"],
)
async def my_notifications(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
):
    return await forward(
        request,
        INTERVIEW_SERVICE_URL,
        "/notifications/my",
        credentials,
    )
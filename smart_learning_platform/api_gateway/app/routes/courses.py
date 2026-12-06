
from typing import Optional

from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.course import (
    CourseCreate,
    CourseUpdate,
    CourseResponse,
    CourseSummaryResponse,
    CourseDeleteResponse
)


router = APIRouter(
    prefix="/courseservice/courses",
    tags=["Course Management Service"]
)

security = HTTPBearer()


# CREATE COURSE - INSTRUCTOR
@router.post(
    "/",
    response_model=CourseResponse
)
async def create_course(
    course_data: CourseCreate,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        "/courses/"
    )


# VIEW COURSES - SEARCH AND FILTER
@router.get(
    "/",
    response_model=list[CourseResponse]
)
async def get_courses(
    request: Request,
    search: Optional[str] = None,
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 10,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        "/courses/"
    )


# COURSE SUMMARY - ADMIN ONLY
@router.get(
    "/summary",
    response_model=CourseSummaryResponse
)
async def get_courses_summary(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        "/courses/summary"
    )


# VIEW COURSE DETAILS
@router.get(
    "/{course_id}",
    response_model=CourseResponse
)
async def get_course(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        f"/courses/{course_id}"
    )


# UPDATE COURSE
@router.put(
    "/{course_id}",
    response_model=CourseResponse
)
async def update_course(
    course_id: int,
    course_data: CourseUpdate,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        f"/courses/{course_id}"
    )


# PUBLISH COURSE
@router.patch(
    "/{course_id}/publish",
    response_model=CourseResponse
)
async def publish_course(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        f"/courses/{course_id}/publish"
    )


# UNPUBLISH COURSE
@router.patch(
    "/{course_id}/unpublish",
    response_model=CourseResponse
)
async def unpublish_course(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        f"/courses/{course_id}/unpublish"
    )


# DELETE COURSE
@router.delete(
    "/{course_id}",
    response_model=CourseDeleteResponse
)
async def delete_course(
    course_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.COURSE_SERVICE_URL,
        f"/courses/{course_id}"
    )

from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.analytics import AnalyticsResponse


router = APIRouter(
    prefix="/analyticsservice/analytics",
    tags=["Analytics Service"]
)

security = HTTPBearer()


# ADMIN - GENERATE COMPLETE ANALYTICS REPORT
@router.post(
    "/generate",
    response_model=AnalyticsResponse
)
async def generate_analytics(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ANALYTICS_SERVICE_URL,
        "/analytics/generate"
    )


# ADMIN - GET ALL ANALYTICS REPORTS
@router.get(
    "/",
    response_model=list[AnalyticsResponse]
)
async def get_all_analytics(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ANALYTICS_SERVICE_URL,
        "/analytics/"
    )


# ADMIN - GET ANALYTICS REPORT BY ID
@router.get(
    "/{report_id}",
    response_model=AnalyticsResponse
)
async def get_analytics_by_id(
    report_id: int,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.ANALYTICS_SERVICE_URL,
        f"/analytics/{report_id}"
    )
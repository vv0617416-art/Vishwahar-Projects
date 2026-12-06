
from fastapi import APIRouter, Request, Depends, Header
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse,
    NotificationSummaryResponse
)


router = APIRouter(
    prefix="/notificationservice/notifications",
    tags=["Notification Service"]
)

security = HTTPBearer()


# ADMIN - NOTIFICATION SUMMARY
@router.get(
    "/summary",
    response_model=NotificationSummaryResponse
)
async def get_notification_summary(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.NOTIFICATION_SERVICE_URL,
        "/notifications/summary"
    )


# INTERNAL SERVICE - CREATE NOTIFICATION
@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=201
)
async def create_notification(
    notification_data: NotificationCreate,
    request: Request,
    x_internal_token: str = Header(...)
):
    return await forward_request(
        request,
        settings.NOTIFICATION_SERVICE_URL,
        "/notifications/"
    )


# GET MY NOTIFICATIONS
@router.get(
    "/my",
    response_model=list[NotificationResponse]
)
async def get_my_notifications(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.NOTIFICATION_SERVICE_URL,
        "/notifications/my"
    )


# ADMIN - GET ALL NOTIFICATIONS
@router.get(
    "/",
    response_model=list[NotificationResponse]
)
async def get_all_notifications(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.NOTIFICATION_SERVICE_URL,
        "/notifications/"
    )

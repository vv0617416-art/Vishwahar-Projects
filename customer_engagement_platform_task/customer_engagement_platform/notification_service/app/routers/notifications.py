import os
import secrets

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.notification import NotificationCreate, NotificationResponse
from app.services.notification_service import (
    create_notification,
    get_notifications,
    mark_notification_read,
)

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.post("/", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
def create_notification_endpoint(
    data: NotificationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if data.recipient_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot create notifications for another user")
    return create_notification(data=data, db=db)


@router.post("/internal", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
def create_internal_notification(
    data: NotificationCreate,
    db: Session = Depends(get_db),
    internal_key: str | None = Header(default=None, alias="X-Internal-Service-Key"),
):
    expected_key = os.getenv("INTERNAL_SERVICE_KEY")
    if not expected_key or not internal_key or not secrets.compare_digest(internal_key, expected_key):
        raise HTTPException(status_code=403, detail="Invalid internal service credentials")
    return create_notification(data=data, db=db)


@router.get("/")
def list_notifications_endpoint(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    unread_only: bool = False,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_notifications(
        db=db,
        recipient_id=current_user.id,
        page=page,
        page_size=page_size,
        unread_only=unread_only,
    )


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read_endpoint(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return mark_notification_read(
        notification_id=notification_id,
        recipient_id=current_user.id,
        db=db,
    )

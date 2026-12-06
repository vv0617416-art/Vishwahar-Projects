
import logging

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse,
)
from app.services.email_service import send_email_notification

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_notification(
    payload: NotificationCreate,
    db: Session = Depends(get_db),
):
    notification_data = payload.model_dump(exclude={"to_email"})

    notification = Notification(**notification_data)
    db.add(notification)
    db.commit()
    db.refresh(notification)

    # Send a real email if SMTP is configured; otherwise log a mock email.
    if payload.to_email:
        email_result = send_email_notification(
            to_email=payload.to_email,
            subject=payload.title,
            body=payload.message,
        )
        logger.info("Email notification result: %s", email_result)
    else:
        logger.info(
            "Mock email skipped: no recipient email provided. "
            "Notification ID: %s, title: %s, message: %s",
            notification.id,
            payload.title,
            payload.message,
        )

    return notification


@router.get("/", response_model=list[NotificationResponse])
def list_notifications(
    user_id: int | None = Query(default=None, ge=1),
    unread_only: bool = False,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Notification)

    if user_id is not None:
        query = query.filter(Notification.user_id == user_id)

    if unread_only:
        query = query.filter(Notification.is_read.is_(False))

    return (
        query.order_by(Notification.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
):
    notification = db.get(Notification, notification_id)

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification

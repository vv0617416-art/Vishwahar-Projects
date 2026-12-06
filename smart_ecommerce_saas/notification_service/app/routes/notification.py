from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse
)

from app.services.email_service import send_email


router = APIRouter(
    prefix="/notifications",
    tags=["Notification Management"]
)


# CREATE NOTIFICATION
@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_notification(
    notification_data: NotificationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    # Customer can create notification only for themselves.
    # Admin can create notification for any user.
    if (
        current_user["role"] != "Admin"
        and notification_data.user_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You can create notifications only for yourself"
        )

    notification = Notification(
        user_id=notification_data.user_id,
        order_id=notification_data.order_id,
        payment_id=notification_data.payment_id,
        title=notification_data.title,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
        recipient_email=str(notification_data.recipient_email),
        status="Pending"
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    # Send email
    if notification.notification_type == "Email":

        email_sent = send_email(
            recipient_email=notification.recipient_email,
            subject=notification.title,
            message=notification.message
        )

        if email_sent:
            notification.status = "Sent"
            notification.sent_at = datetime.now(timezone.utc)
        else:
            notification.status = "Failed"

        db.commit()
        db.refresh(notification)

    return notification


# GET MY NOTIFICATIONS
@router.get(
    "/my",
    response_model=list[NotificationResponse]
)
def get_my_notifications(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user["id"])
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


# GET ALL NOTIFICATIONS - ADMIN
@router.get(
    "/",
    response_model=list[NotificationResponse]
)
def get_all_notifications(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):

    return (
        db.query(Notification)
        .order_by(Notification.created_at.desc())
        .all()
    )


# GET NOTIFICATION BY ID
@router.get(
    "/{notification_id}",
    response_model=NotificationResponse
)
def get_notification_by_id(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    if (
        current_user["role"] != "Admin"
        and notification.user_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to view this notification"
        )

    return notification
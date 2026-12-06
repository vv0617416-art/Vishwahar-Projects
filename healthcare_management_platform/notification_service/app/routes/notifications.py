
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.notification import (
    Notification,
    NotificationStatus
)
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse,
    NotificationStatusUpdate
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_notification(
    notification_data: NotificationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    notification = Notification(
        user_id=notification_data.user_id,
        notification_type=notification_data.notification_type,
        title=notification_data.title,
        message=notification_data.message,
        recipient_email=notification_data.recipient_email,
        status=NotificationStatus.PENDING
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return notification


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
        .filter(Notification.user_id == current_user["user_id"])
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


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


@router.get(
    "/{notification_id}",
    response_model=NotificationResponse
)
def get_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id
    ).first()

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    if (
        current_user["role"] != "Admin"
        and notification.user_id != current_user["user_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to access this notification"
        )

    return notification


@router.patch(
    "/{notification_id}/status",
    response_model=NotificationResponse
)
def update_notification_status(
    notification_id: int,
    status_data: NotificationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id
    ).first()

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.status = status_data.status

    if status_data.status == NotificationStatus.SENT:
        notification.sent_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(notification)

    return notification


import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.email_service import send_email
from app.db.database import get_db
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse,
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    try:
        response = httpx.get(
            f"{settings.AUTH_SERVICE_URL}/auth/me",
            headers={
                "Authorization": f"Bearer {credentials.credentials}"
            },
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Authentication service is unavailable",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )

    user = response.json()

    if not user.get("is_active"):
        raise HTTPException(
            status_code=403,
            detail="Inactive users cannot access notifications",
        )

    return user


# Create notification and send email (admin only)
@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_notification(
    notification_data: NotificationCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    current_user = get_current_user(credentials)

    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can create notifications",
        )

    notification = Notification(
        user_id=notification_data.user_id,
        ticket_id=notification_data.ticket_id,
        title=notification_data.title,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
    )

    try:
        db.add(notification)
        db.commit()
        db.refresh(notification)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create notification",
        )

    # Send email after the database transaction succeeds.
    try:
        email_sent = send_email(
            to_email=str(notification_data.email),
            subject=notification_data.title,
            body=notification_data.message,
        )

        if not email_sent:
            print(
                f"Notification {notification.id} saved, "
                "but email delivery failed."
            )
    except Exception as exc:
        # Email errors must not undo the saved notification.
        print(f"Email sending error: {exc}")

    return notification


# List current user's notifications
@router.get("/", response_model=list[NotificationResponse])
def get_notifications(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    unread_only: bool = Query(default=False),
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Notification).filter(
        Notification.user_id == user["id"]
    )

    if unread_only:
        query = query.filter(Notification.is_read.is_(False))

    offset = (page - 1) * page_size

    return (
        query.order_by(Notification.created_at.desc())
        .offset(offset)
        .limit(page_size)
        .all()
    )


# Mark notification as read
@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
)
def mark_notification_read(
    notification_id: int,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == user["id"],
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found",
        )

    notification.is_read = True

    try:
        db.commit()
        db.refresh(notification)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update notification",
        )

    return notification

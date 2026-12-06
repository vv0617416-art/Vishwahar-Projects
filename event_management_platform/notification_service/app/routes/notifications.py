import smtplib

from email.message import EmailMessage

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings

from app.models.notification import (
    Notification,
    NotificationStatus
)

from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.post("/", response_model=NotificationResponse)
def create_notification(
    notification_data: NotificationCreate,
    x_internal_token: str = Header(...),
    db: Session = Depends(get_db)
):

    if x_internal_token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            status_code=401,
            detail="Invalid internal service token"
        )

    notification = Notification(
        user_id=notification_data.user_id,
        booking_id=notification_data.booking_id,
        recipient_email=str(notification_data.recipient_email),
        subject=notification_data.subject,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
        status=NotificationStatus.Pending
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    try:

        if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
            raise ValueError("Email credentials are not configured")

        email = EmailMessage()

        email["Subject"] = notification.subject
        email["From"] = settings.EMAIL_FROM
        email["To"] = notification.recipient_email

        email.set_content(notification.message)

        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT
        ) as server:

            server.starttls()

            server.login(
                settings.EMAIL_HOST_USER,
                settings.EMAIL_HOST_PASSWORD
            )

            server.send_message(email)

        notification.status = NotificationStatus.Sent

    except Exception:
        notification.status = NotificationStatus.Failed

    db.commit()
    db.refresh(notification)

    return notification


@router.get("/my", response_model=list[NotificationResponse])
def get_my_notifications(
    user_id: int,
    db: Session = Depends(get_db)
):

    return (
        db.query(Notification)
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .all()
    )
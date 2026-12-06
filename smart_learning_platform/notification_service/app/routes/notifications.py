
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from email.message import EmailMessage
import aiosmtplib
import secrets
import logging

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import get_current_user, require_role
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)

logger = logging.getLogger(__name__)


# ADMIN - NOTIFICATION ANALYTICS SUMMARY
@router.get("/summary")
def get_notification_summary(
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    return {
        "total_notifications": db.query(Notification).count(),
        "sent_notifications": db.query(Notification).filter(
            Notification.status == "Sent"
        ).count(),
        "failed_notifications": db.query(Notification).filter(
            Notification.status == "Failed"
        ).count(),
        "pending_notifications": db.query(Notification).filter(
            Notification.status == "Pending"
        ).count()
    }


# CREATE NOTIFICATION - INTERNAL SERVICE ONLY
@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=201
)
async def create_notification(
    notification_data: NotificationCreate,
    x_internal_token: str = Header(...),
    db: Session = Depends(get_db)
):
    # Validate Internal Service Token
    if not secrets.compare_digest(
        x_internal_token,
        settings.INTERNAL_SERVICE_TOKEN
    ):
        raise HTTPException(
            status_code=403,
            detail="Invalid internal service token"
        )

    # Create Notification Record
    notification = Notification(
        user_id=notification_data.user_id,
        recipient_email=notification_data.recipient_email,
        subject=notification_data.subject,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
        status="Pending"
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    # SEND EMAIL USING GMAIL SMTP
    try:
        if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
            raise ValueError(
                "SMTP credentials are not configured"
            )

        email = EmailMessage()

        email["From"] = (
            settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME
        )

        email["To"] = notification.recipient_email
        email["Subject"] = notification.subject

        email.set_content(notification.message)

        # Gmail SMTP - Port 465 with SSL
        await aiosmtplib.send(
            email,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            use_tls=True,
            username=settings.SMTP_USERNAME,
            password=settings.SMTP_PASSWORD,
            timeout=30
        )

        notification.status = "Sent"

        logger.info(
            "Email sent successfully for notification ID %s",
            notification.id
        )

    except Exception:
        logger.exception(
            "Email sending failed for notification ID %s",
            notification.id
        )

        notification.status = "Failed"

    # Update Notification Status
    db.commit()
    db.refresh(notification)

    return notification


# GET MY NOTIFICATIONS
@router.get(
    "/my",
    response_model=list[NotificationResponse]
)
def get_my_notifications(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Notification).filter(
        Notification.user_id == current_user["user_id"]
    ).order_by(
        Notification.created_at.desc()
    ).all()


# ADMIN - GET ALL NOTIFICATIONS
@router.get(
    "/",
    response_model=list[NotificationResponse]
)
def get_all_notifications(
    current_user: dict = Depends(require_role("Admin")),
    db: Session = Depends(get_db)
):
    return db.query(Notification).order_by(
        Notification.created_at.desc()
    ).all()

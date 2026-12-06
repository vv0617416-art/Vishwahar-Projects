
import smtplib
from email.message import EmailMessage
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import (
    SECRET_KEY,
    ALGORITHM,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USERNAME,
    SMTP_PASSWORD,
    SMTP_FROM_EMAIL,
    SMTP_TLS
)

from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        return int(user_id)

    except (JWTError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


def send_email(recipient_email: str, title: str, message: str):
    if not all([
        SMTP_HOST,
        SMTP_USERNAME,
        SMTP_PASSWORD,
        SMTP_FROM_EMAIL,
        recipient_email
    ]):
        raise ValueError("SMTP configuration or recipient email is missing")

    email = EmailMessage()
    email["Subject"] = title
    email["From"] = SMTP_FROM_EMAIL
    email["To"] = recipient_email
    email.set_content(message)

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        if SMTP_TLS:
            server.starttls()

        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(email)


@router.post(
    "/",
    response_model=NotificationResponse,
    status_code=201
)
def create_notification(
    notification_data: NotificationCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    notification = Notification(
        recipient_id=notification_data.recipient_id,
        title=notification_data.title,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
        status="Unread",
        email_status="Pending",
        is_read=False
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    # Email integration will be connected later.
    try:
        raise ValueError("Recipient email lookup is not integrated yet")

    except Exception:
        notification.email_status = "Failed"
        db.commit()
        db.refresh(notification)

    return notification


@router.get(
    "/",
    response_model=list[NotificationResponse]
)
def get_my_notifications(
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    return (
        db.query(Notification)
        .filter(Notification.recipient_id == current_user)
        .order_by(Notification.created_at.desc())
        .all()
    )


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse
)
def mark_notification_as_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.recipient_id == current_user
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.status = "Read"
    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return notification

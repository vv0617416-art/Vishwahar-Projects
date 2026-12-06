
import logging
import smtplib
from email.message import EmailMessage

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.notification import Notification

logger = logging.getLogger(__name__)


def send_alert_email(
    recipient_email: str,
    title: str,
    message: str,
) -> bool:
    """Send an alert email using SMTP."""

    if not recipient_email:
        logger.warning("Alert email skipped: recipient email is empty.")
        return False

    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        logger.warning("Alert email skipped: SMTP credentials are not configured.")
        return False

    email = EmailMessage()
    email["Subject"] = title
    email["From"] = settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME
    email["To"] = recipient_email
    email.set_content(message)

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=15,
        ) as server:
            if settings.SMTP_USE_TLS:
                server.starttls()

            server.login(
                settings.SMTP_USERNAME,
                settings.SMTP_PASSWORD,
            )
            server.send_message(email)

        logger.info("Alert email sent successfully to %s", recipient_email)
        return True

    except (smtplib.SMTPException, OSError) as exc:
        logger.exception("Failed to send alert email: %s", exc)
        return False


def create_notification(
    db: Session,
    organization_id: int,
    title: str,
    message: str,
    notification_type: str = "SYSTEM",
    user_id: int | None = None,
) -> Notification:
    """Create an in-app notification."""

    notification = Notification(
        organization_id=organization_id,
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        is_read=False,
    )

    db.add(notification)
    db.flush()

    return notification

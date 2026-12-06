
import logging
import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

# Load environment variables from the root .env file
load_dotenv()

logger = logging.getLogger(__name__)


def send_email_notification(
    to_email: str,
    subject: str,
    body: str,
) -> dict:
    """
    Send an email when SMTP credentials are configured.
    If SMTP credentials are unavailable or email delivery fails,
    log a mock email notification instead.
    """
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    from_email = os.getenv("SMTP_FROM_EMAIL") or smtp_username

    # Use mock email when SMTP credentials are missing
    if not all((smtp_host, smtp_username, smtp_password, from_email)):
        logger.warning(
            "MOCK EMAIL notification | To: %s | Subject: %s | Body: %s",
            to_email,
            subject,
            body,
        )
        return {
            "status": "mock",
            "message": "SMTP credentials unavailable; mock email logged",
        }

    # Prepare email
    message = EmailMessage()
    message["From"] = from_email
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    # Attempt real email delivery
    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_username, smtp_password)
            server.send_message(message)

        logger.info("Email sent successfully to %s", to_email)

        return {
            "status": "sent",
            "message": "Email notification sent successfully",
        }

    except Exception:
        logger.exception("Email delivery failed")

        logger.warning(
            "MOCK EMAIL fallback | To: %s | Subject: %s | Body: %s",
            to_email,
            subject,
            body,
        )
        return {
            "status": "mock",
            "message": "Email delivery failed; mock email logged",
        }

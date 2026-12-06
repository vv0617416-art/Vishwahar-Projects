import smtplib
from email.message import EmailMessage

from app.core.config import settings


def send_email(
    to_email: str,
    subject: str,
    body: str,
):
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        return False

    message = EmailMessage()

    message["From"] = settings.FROM_EMAIL or settings.SMTP_USERNAME
    message["To"] = to_email
    message["Subject"] = subject

    message.set_content(body)

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
        ) as server:

            server.starttls()

            server.login(
                settings.SMTP_USERNAME,
                settings.SMTP_PASSWORD,
            )

            server.send_message(message)

        return True

    except Exception:
        return False
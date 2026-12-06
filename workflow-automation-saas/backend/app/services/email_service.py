import aiosmtplib
from email.message import EmailMessage

from app.core.config import settings


async def send_email(
    to_email: str,
    subject: str,
    body: str,
) -> dict:
    message = EmailMessage()
    message["From"] = settings.SMTP_USER
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    try:
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USER,
            password=settings.SMTP_PASSWORD,
            start_tls=True,
        )

        return {
            "status": "SUCCESS",
            "message": "Email sent successfully",
            "to_email": to_email,
        }

    except Exception as exc:
        raise RuntimeError(f"Email sending failed: {exc}") from exc

import smtplib
from email.message import EmailMessage

from app.core.config import settings


def send_email(to_email: str, subject: str, body: str) -> bool:
    if not settings.SMTP_EMAIL or not settings.SMTP_PASSWORD:
        print("SMTP credentials are not configured.")
        return False

    message = EmailMessage()
    message["From"] = settings.SMTP_EMAIL
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=15,
        ) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(
                settings.SMTP_EMAIL,
                settings.SMTP_PASSWORD,
            )
            server.send_message(message)

        print(f"Email sent successfully to {to_email}")
        return True

    except (smtplib.SMTPException, OSError) as exc:
        print(f"Email sending failed: {exc}")
        return False

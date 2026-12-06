import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings


def send_email(
    recipient_email: str,
    subject: str,
    message: str
):
    try:
        email_message = MIMEMultipart()

        email_message["From"] = settings.SMTP_EMAIL
        email_message["To"] = recipient_email
        email_message["Subject"] = subject

        email_message.attach(
            MIMEText(message, "plain")
        )

        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT
        ) as server:

            server.starttls()

            server.login(
                settings.SMTP_EMAIL,
                settings.SMTP_PASSWORD
            )

            server.send_message(email_message)

        return True

    except Exception as error:
        print("Email Sending Error:", str(error))
        return False
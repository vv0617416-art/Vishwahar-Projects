import os
import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def send_email(
    to_email: str,
    subject: str,
    message: str
):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if not smtp_host or not smtp_username or not smtp_password:
        return False

    try:
        msg = MIMEMultipart()
        msg["From"] = smtp_username
        msg["To"] = to_email
        msg["Subject"] = subject

        msg.attach(
            MIMEText(message, "plain")
        )

        server = smtplib.SMTP(
            smtp_host,
            smtp_port
        )

        server.starttls()

        server.login(
            smtp_username,
            smtp_password
        )

        server.sendmail(
            smtp_username,
            to_email,
            msg.as_string()
        )

        server.quit()

        return True

    except Exception:
        return False
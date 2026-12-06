import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()


def send_email(to_email, subject, message):

    email = EmailMessage()
    email["From"] = os.getenv("EMAIL_FROM")
    email["To"] = to_email
    email["Subject"] = subject
    email.set_content(message)

    with smtplib.SMTP(
        os.getenv("SMTP_HOST"),
        int(os.getenv("SMTP_PORT"))
    ) as server:

        server.starttls()

        server.login(
            os.getenv("SMTP_USERNAME"),
            os.getenv("SMTP_PASSWORD")
        )

        server.send_message(email)
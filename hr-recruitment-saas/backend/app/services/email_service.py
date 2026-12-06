import os
import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv


# Load environment variables from .env file
load_dotenv()


# SMTP Configuration
SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_email(
    to_email: str,
    subject: str,
    body: str,
):
    """
    Send email using Gmail SMTP.
    """

    # Validate SMTP configuration
    if not SMTP_HOST:
        print("Email sending failed: SMTP_HOST is missing")
        return False

    if not SMTP_USER:
        print("Email sending failed: SMTP_USER is missing")
        return False

    if not SMTP_PASSWORD:
        print("Email sending failed: SMTP_PASSWORD is missing")
        return False

    # Create email message
    message = MIMEMultipart()

    message["From"] = SMTP_USER
    message["To"] = to_email
    message["Subject"] = subject

    # Add email body
    message.attach(
        MIMEText(body, "plain")
    )

    try:
        # Connect to Gmail SMTP server
        with smtplib.SMTP(
            SMTP_HOST,
            SMTP_PORT,
        ) as server:

            # Secure connection using TLS
            server.starttls()

            # Login using Gmail and App Password
            server.login(
                SMTP_USER,
                SMTP_PASSWORD,
            )

            # Send email
            server.send_message(message)

        print(
            f"Email sent successfully to: {to_email}"
        )

        return True

    except smtplib.SMTPAuthenticationError:
        print(
            "Email sending failed: "
            "Invalid Gmail address or App Password"
        )
        return False

    except Exception as e:
        print(f"Email sending failed: {e}")
        return False
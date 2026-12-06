import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class Settings:
    PROJECT_NAME = "Support Ticket Notification Service"

    DATABASE_URL = os.getenv(
        "NOTIFICATION_DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/support_notification_db",
    )

    AUTH_SERVICE_URL = os.getenv(
        "AUTH_SERVICE_URL",
        "http://127.0.0.1:8001",
    )

    NOTIFICATION_SERVICE_URL = os.getenv(
        "NOTIFICATION_SERVICE_URL",
        "http://127.0.0.1:8004",
    )

    SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
    SMTP_EMAIL = os.getenv("SMTP_EMAIL", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    SMTP_STARTTLS = True


settings = Settings()
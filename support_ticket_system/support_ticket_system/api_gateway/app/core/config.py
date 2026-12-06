
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class Settings:
    PROJECT_NAME = "Support Ticket API Gateway"

    AUTH_SERVICE_URL = os.getenv(
        "AUTH_SERVICE_URL", "http://127.0.0.1:8001"
    )
    TICKET_SERVICE_URL = os.getenv(
        "TICKET_SERVICE_URL", "http://127.0.0.1:8002"
    )
    ASSIGNMENT_SERVICE_URL = os.getenv(
        "ASSIGNMENT_SERVICE_URL", "http://127.0.0.1:8003"
    )
    NOTIFICATION_SERVICE_URL = os.getenv(
        "NOTIFICATION_SERVICE_URL", "http://127.0.0.1:8004"
    )
    ANALYTICS_SERVICE_URL = os.getenv(
        "ANALYTICS_SERVICE_URL", "http://127.0.0.1:8005"
    )


settings = Settings()

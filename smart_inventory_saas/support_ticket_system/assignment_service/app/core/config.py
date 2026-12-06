
import os
from pathlib import Path

from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class Settings:
    PROJECT_NAME = "Support Ticket Assignment Service"

    DATABASE_URL = os.getenv(
        "ASSIGNMENT_DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/support_assignment_db",
    )

    AUTH_SERVICE_URL = os.getenv(
        "AUTH_SERVICE_URL",
        "http://127.0.0.1:8001",
    )

    TICKET_SERVICE_URL = os.getenv(
        "TICKET_SERVICE_URL",
        "http://127.0.0.1:8002",
    )

    NOTIFICATION_SERVICE_URL = os.getenv(
        "NOTIFICATION_SERVICE_URL",
        "http://127.0.0.1:8004",
    )


settings = Settings()


import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class Settings:
    PROJECT_NAME = "Support Ticket Analytics Service"

    AUTH_SERVICE_URL = os.getenv(
        "AUTH_SERVICE_URL",
        "http://127.0.0.1:8001",
    )

    TICKET_SERVICE_URL = os.getenv(
        "TICKET_SERVICE_URL",
        "http://127.0.0.1:8002",
    )

    ASSIGNMENT_SERVICE_URL = os.getenv(
        "ASSIGNMENT_SERVICE_URL",
        "http://127.0.0.1:8003",
    )


settings = Settings()

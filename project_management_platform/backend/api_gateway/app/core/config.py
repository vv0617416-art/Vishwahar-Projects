import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001"
)

PROJECT_SERVICE_URL = os.getenv(
    "PROJECT_SERVICE_URL",
    "http://127.0.0.1:8002"
)

TASK_SERVICE_URL = os.getenv(
    "TASK_SERVICE_URL",
    "http://127.0.0.1:8003"
)

COLLABORATION_SERVICE_URL = os.getenv(
    "COLLABORATION_SERVICE_URL",
    "http://127.0.0.1:8004"
)

NOTIFICATION_SERVICE_URL = os.getenv(
    "NOTIFICATION_SERVICE_URL",
    "http://127.0.0.1:8005"
)

ANALYTICS_SERVICE_URL = os.getenv(
    "ANALYTICS_SERVICE_URL",
    "http://127.0.0.1:8006"
)
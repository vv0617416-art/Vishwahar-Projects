import os
from dotenv import load_dotenv

load_dotenv()


AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://127.0.0.1:8001")
JOB_SERVICE_URL = os.getenv("JOB_SERVICE_URL", "http://127.0.0.1:8002")
APPLICATION_SERVICE_URL = os.getenv(
    "APPLICATION_SERVICE_URL", "http://127.0.0.1:8003"
)
MATCHING_SERVICE_URL = os.getenv(
    "MATCHING_SERVICE_URL", "http://127.0.0.1:8004"
)
INTERVIEW_SERVICE_URL = os.getenv(
    "INTERVIEW_SERVICE_URL", "http://127.0.0.1:8005"
)
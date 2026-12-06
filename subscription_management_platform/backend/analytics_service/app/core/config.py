import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001"
)

PLAN_SERVICE_URL = os.getenv(
    "PLAN_SERVICE_URL",
    "http://127.0.0.1:8002"
)

SUBSCRIPTION_SERVICE_URL = os.getenv(
    "SUBSCRIPTION_SERVICE_URL",
    "http://127.0.0.1:8003"
)

PAYMENT_SERVICE_URL = os.getenv(
    "PAYMENT_SERVICE_URL",
    "http://127.0.0.1:8004"
)
import os

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001",
)

CUSTOMER_SERVICE_URL = os.getenv(
    "CUSTOMER_SERVICE_URL",
    "http://127.0.0.1:8002",
)

ACTIVITY_SERVICE_URL = os.getenv(
    "ACTIVITY_SERVICE_URL",
    "http://127.0.0.1:8003",
)
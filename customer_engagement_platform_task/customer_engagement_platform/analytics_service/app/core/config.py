import os

CUSTOMER_SERVICE_URL = os.getenv(
    "CUSTOMER_SERVICE_URL",
    "http://127.0.0.1:8002",
)

SALES_SERVICE_URL = os.getenv(
    "SALES_SERVICE_URL",
    "http://127.0.0.1:8003",
)

ACTIVITY_SERVICE_URL = os.getenv(
    "ACTIVITY_SERVICE_URL",
    "http://127.0.0.1:8004",
)

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001",
)

REQUEST_TIMEOUT = float(
    os.getenv("ANALYTICS_REQUEST_TIMEOUT", "5.0")
)
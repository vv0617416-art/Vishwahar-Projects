import os

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001",
)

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

NOTIFICATION_SERVICE_URL = os.getenv(
    "NOTIFICATION_SERVICE_URL",
    "http://127.0.0.1:8005",
)

ANALYTICS_SERVICE_URL = os.getenv(
    "ANALYTICS_SERVICE_URL",
    "http://127.0.0.1:8006",
)

REQUEST_TIMEOUT = float(
    os.getenv("GATEWAY_REQUEST_TIMEOUT", "10.0")
)
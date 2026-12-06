import os

DATABASE_URL = os.getenv(
    "ACTIVITY_DATABASE_URL",
    "mysql+pymysql://root:vishwa%40123@localhost:3306/crm_activities"
)

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "crm-dev-secret-key-change-before-production"
)

ALGORITHM = "HS256"

CUSTOMER_SERVICE_URL = os.getenv(
    "CUSTOMER_SERVICE_URL",
    "http://127.0.0.1:8002"
)
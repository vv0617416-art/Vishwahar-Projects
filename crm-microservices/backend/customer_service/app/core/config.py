import os

DATABASE_URL = os.getenv(
    "CUSTOMER_DATABASE_URL",
    "mysql+pymysql://root:vishwa%40123@localhost:3306/crm_customers"
)

AUTH_SERVICE_URL = os.getenv(
    "AUTH_SERVICE_URL",
    "http://127.0.0.1:8001"
)

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "crm-dev-secret-key-change-before-production"
)

ALGORITHM = "HS256"
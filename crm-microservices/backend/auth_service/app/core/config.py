import os

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "crm-dev-secret-key-change-before-production"
)

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 30

DATABASE_URL = os.getenv(
    "AUTH_DATABASE_URL",
    "mysql+pymysql://root:vishwa%40123@localhost:3306/crm_auth"
)
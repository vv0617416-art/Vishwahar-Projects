import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL = os.getenv(
        "NOTIFICATION_DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/recruitment_notifications_db"
    )

    JWT_SECRET_KEY = os.getenv(
        "JWT_SECRET_KEY",
        "change-this-secret-before-deployment"
    )

    JOB_SERVICE_URL = os.getenv(
        "JOB_SERVICE_URL",
        "http://127.0.0.1:8002"
    )

    APPLICATION_SERVICE_URL = os.getenv(
        "APPLICATION_SERVICE_URL",
        "http://127.0.0.1:8003"
    )


settings = Settings()
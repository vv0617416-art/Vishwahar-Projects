import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL = os.getenv(
        "JOB_DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/recruitment_jobs_db"
    )

    AUTH_SERVICE_URL = os.getenv(
        "AUTH_SERVICE_URL",
        "http://127.0.0.1:8001"
    )

    SECRET_KEY = os.getenv(
        "JWT_SECRET_KEY",
        "change-this-secret-before-deployment"
    )


settings = Settings()
import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL = os.getenv(
        "AUTH_DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/recruitment_auth_db"
    )

    SECRET_KEY = os.getenv(
        "JWT_SECRET_KEY",
        "change-this-secret-before-deployment"
    )

    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 60


settings = Settings()
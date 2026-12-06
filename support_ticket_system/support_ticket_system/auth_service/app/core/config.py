
import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    PROJECT_NAME: str = "Support Ticket Auth Service"
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:vishwa%40123@localhost:3306/support_auth_db"
    )
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY",
        "change_this_to_a_long_random_secret_key"
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


settings = Settings()

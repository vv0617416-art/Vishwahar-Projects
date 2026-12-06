
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    APP_NAME: str = "Healthcare Notification Service"
    APP_HOST: str = "127.0.0.1"
    APP_PORT: int = 8005

    DATABASE_URL: str

    SECRET_KEY: str
    ALGORITHM: str = "HS256"

    AUTH_SERVICE_URL: str = "http://127.0.0.1:8001"

    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""

    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        extra="ignore"
    )


settings = Settings()

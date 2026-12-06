
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):

    APP_NAME: str = "Healthcare Patient Records Service"
    APP_HOST: str = "127.0.0.1"
    APP_PORT: int = 8004

    DATABASE_URL: str

    SECRET_KEY: str
    ALGORITHM: str = "HS256"

    AUTH_SERVICE_URL: str = "http://127.0.0.1:8001"
    
    DOCTOR_SERVICE_URL: str = "http://127.0.0.1:8002"

    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        extra="ignore"
    )


settings = Settings()

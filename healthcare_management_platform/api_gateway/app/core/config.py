
from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path


ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    APP_NAME: str = "Healthcare API Gateway"
    APP_HOST: str = "127.0.0.1"
    APP_PORT: int = 8007

    AUTH_SERVICE_URL: str
    DOCTOR_SERVICE_URL: str
    APPOINTMENT_SERVICE_URL: str
    PATIENT_RECORDS_SERVICE_URL: str
    NOTIFICATION_SERVICE_URL: str
    ANALYTICS_SERVICE_URL: str

    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        extra="ignore"
    )


settings = Settings()

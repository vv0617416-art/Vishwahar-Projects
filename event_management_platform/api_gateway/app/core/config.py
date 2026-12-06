from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    AUTH_SERVICE_URL: str
    EVENT_SERVICE_URL: str
    BOOKING_SERVICE_URL: str
    PAYMENT_SERVICE_URL: str
    NOTIFICATION_SERVICE_URL: str
    ANALYTICS_SERVICE_URL: str

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
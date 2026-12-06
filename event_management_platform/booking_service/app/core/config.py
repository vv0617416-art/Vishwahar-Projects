from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    DATABASE_URL: str

    SECRET_KEY: str

    ALGORITHM: str = "HS256"

    EVENT_SERVICE_URL: str

    PAYMENT_SERVICE_URL: str

    AUTH_SERVICE_URL: str

    NOTIFICATION_SERVICE_URL: str

    INTERNAL_SERVICE_TOKEN: str

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
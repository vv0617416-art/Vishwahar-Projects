from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    DATABASE_URL: str

    INTERNAL_SERVICE_TOKEN: str

    SMTP_HOST: str = "smtp.gmail.com"

    SMTP_PORT: int = 587

    EMAIL_HOST_USER: str = ""

    EMAIL_HOST_PASSWORD: str = ""

    EMAIL_FROM: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
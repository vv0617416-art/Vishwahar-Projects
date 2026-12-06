from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):

    DATABASE_URL: str

    SECRET_KEY: str

    ALGORITHM: str

    ACCESS_TOKEN_EXPIRE_MINUTES: int

    STRIPE_SECRET_KEY: Optional[str] = None

    STRIPE_PUBLISHABLE_KEY: Optional[str] = None

    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    
    CLOUDINARY_CLOUD_NAME: str | None = None

    CLOUDINARY_API_KEY: str | None = None

    CLOUDINARY_API_SECRET: str | None = None
    
    SMTP_HOST: str | None = None
    
    SMTP_PORT: int | None = None
    
    SMTP_EMAIL: str | None = None 
    SMTP_PASSWORD: str | None = None

    class Config:
        env_file = ".env"


settings = Settings()
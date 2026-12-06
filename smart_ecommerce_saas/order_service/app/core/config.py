from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"

    INVENTORY_SERVICE_URL: str
    PRODUCT_SERVICE_URL: str

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
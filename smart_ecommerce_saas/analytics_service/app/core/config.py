from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str

    SECRET_KEY: str
    ALGORITHM: str

    AUTH_SERVICE_URL: str
    USER_SERVICE_URL: str
    PRODUCT_SERVICE_URL: str
    INVENTORY_SERVICE_URL: str
    ORDER_SERVICE_URL: str
    PAYMENT_SERVICE_URL: str
    NOTIFICATION_SERVICE_URL: str
    SHIPPING_SERVICE_URL: str

    class Config:
        env_file = ".env"


settings = Settings()
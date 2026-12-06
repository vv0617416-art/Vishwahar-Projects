import os

from dotenv import load_dotenv


load_dotenv()


class Settings:

    # ============================================================
    # DATABASE
    # ============================================================

    DATABASE_URL = os.getenv(
        "DATABASE_URL"
    )


    # ============================================================
    # JWT AUTHENTICATION
    # ============================================================

    SECRET_KEY = os.getenv(
        "SECRET_KEY"
    )

    ALGORITHM = os.getenv(
        "ALGORITHM",
        "HS256"
    )

    ACCESS_TOKEN_EXPIRE_MINUTES = int(
        os.getenv(
            "ACCESS_TOKEN_EXPIRE_MINUTES",
            "60"
        )
    )


    # ============================================================
    # STRIPE
    # ============================================================

    STRIPE_SECRET_KEY = os.getenv(
        "STRIPE_SECRET_KEY"
    )


    # ============================================================
    # SMTP EMAIL
    # ============================================================

    MAIL_USERNAME = os.getenv(
        "MAIL_USERNAME"
    )

    MAIL_PASSWORD = os.getenv(
        "MAIL_PASSWORD"
    )

    MAIL_FROM = os.getenv(
        "MAIL_FROM"
    )

    MAIL_PORT = int(
        os.getenv(
            "MAIL_PORT",
            "587"
        )
    )

    MAIL_SERVER = os.getenv(
        "MAIL_SERVER",
        "smtp.gmail.com"
    )

    MAIL_STARTTLS = os.getenv(
        "MAIL_STARTTLS",
        "True"
    ).lower() == "true"

    MAIL_SSL_TLS = os.getenv(
        "MAIL_SSL_TLS",
        "False"
    ).lower() == "true"


    # ============================================================
    # CLOUDINARY
    # ============================================================

    CLOUDINARY_CLOUD_NAME = os.getenv(
        "CLOUDINARY_CLOUD_NAME"
    )

    CLOUDINARY_API_KEY = os.getenv(
        "CLOUDINARY_API_KEY"
    )

    CLOUDINARY_API_SECRET = os.getenv(
        "CLOUDINARY_API_SECRET"
    )


settings = Settings()
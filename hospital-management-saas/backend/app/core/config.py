from dotenv import load_dotenv
import os

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

SECRET_KEY = os.getenv("SECRET_KEY")

ALGORITHM = os.getenv("ALGORITHM")

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES")
)
STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY")

STRIPE_PUBLISHABLE_KEY = os.getenv("STRIPE_PUBLISHABLE_KEY")

CLOUD_NAME = os.getenv("CLOUD_NAME")

API_KEY = os.getenv("API_KEY")

API_SECRET = os.getenv("API_SECRET")

MAIL_USERNAME = os.getenv("MAIL_USERNAME")

MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")

MAIL_FROM = os.getenv("MAIL_FROM")

MAIL_PORT = int(os.getenv("MAIL_PORT"))

MAIL_SERVER = os.getenv("MAIL_SERVER")

MAIL_STARTTLS = os.getenv("MAIL_STARTTLS") == "True"

MAIL_SSL_TLS = os.getenv("MAIL_SSL_TLS") == "True"
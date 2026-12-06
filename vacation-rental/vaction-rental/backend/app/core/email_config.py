import os
import ssl

from dotenv import load_dotenv

from fastapi_mail import (
    ConnectionConfig
)

load_dotenv()

ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE

conf = ConnectionConfig(

    MAIL_USERNAME=os.getenv(
        "MAIL_USERNAME"
    ),

    MAIL_PASSWORD=os.getenv(
        "MAIL_PASSWORD"
    ),

    MAIL_FROM=os.getenv(
        "MAIL_FROM"
    ),

    MAIL_PORT=int(
        os.getenv("MAIL_PORT")
    ),

    MAIL_SERVER=os.getenv(
        "MAIL_SERVER"
    ),

    MAIL_STARTTLS=True,

    MAIL_SSL_TLS=False,

    USE_CREDENTIALS=True,

    VALIDATE_CERTS=False
)
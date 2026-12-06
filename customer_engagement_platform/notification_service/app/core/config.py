import os

DATABASE_URL = os.getenv(
    "NOTIFICATION_DATABASE_URL",
    "mysql+pymysql://root:vishwa%40123@localhost:3306/notification_service_db",
)
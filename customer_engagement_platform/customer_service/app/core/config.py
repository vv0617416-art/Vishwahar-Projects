import os

DATABASE_URL = os.getenv(
    "CUSTOMER_DATABASE_URL",
    "mysql+pymysql://root:vishwa%40123@localhost:3306/customer_engagement_db",
)
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings


print("DATABASE URL:", settings.DATABASE_URL)


engine = create_engine(
    settings.DATABASE_URL,
    echo=True
)


SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


Base = declarative_base()


# ============================================================
# CHECK DATABASE CONNECTION
# ============================================================

try:
    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT
                    DATABASE() AS database_name,
                    @@hostname AS hostname,
                    @@port AS port
            """)
        )

        row = result.fetchone()

        print("========================================")
        print("FASTAPI DATABASE CONNECTION")
        print("DATABASE:", row.database_name)
        print("HOST:", row.hostname)
        print("PORT:", row.port)
        print("========================================")

except Exception as e:

    print("========================================")
    print("DATABASE CONNECTION ERROR")
    print("ERROR:", str(e))
    print("========================================")


def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
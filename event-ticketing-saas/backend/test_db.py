from sqlalchemy import create_engine
from app.core.config import settings

print("DATABASE_URL:", settings.DATABASE_URL)

engine = create_engine(settings.DATABASE_URL)

try:
    with engine.connect() as conn:
        print("✅ Database Connected Successfully")
except Exception as e:
    print("❌ Error:", e)

from dotenv import load_dotenv
import os

from app.core.security import hash_password
from app.db.database import Base, engine, SessionLocal
from app.models.user import User

load_dotenv()

username = os.getenv("ADMIN_USERNAME", "inventory_admin")
email = os.getenv("ADMIN_EMAIL", "admin@gmail.com")
password = os.getenv("ADMIN_PASSWORD", "123456")

Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:
    user = db.query(User).filter(User.email == email).first()

    if user is None:
        user = User(
            username=username,
            email=email,
            hashed_password=hash_password(password),
            role="Admin",
            is_active=True,
        )
        db.add(user)
    else:
        user.username = username
        user.hashed_password = hash_password(password)
        user.role = "Admin"
        user.is_active = True

    db.commit()
    print(f"Admin account is ready: {email}")

except Exception:
    db.rollback()
    raise

finally:
    db.close()

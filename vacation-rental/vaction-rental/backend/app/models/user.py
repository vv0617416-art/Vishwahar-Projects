from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String(255), unique=True)

    hashed_password = Column(String(255))

    role = Column(String(50))

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
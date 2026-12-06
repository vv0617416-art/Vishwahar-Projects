from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, DateTime, Boolean, Enum, UniqueConstraint
)

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False, unique=True, index=True)
    hashed_password = Column(String(255), nullable=False)

    role = Column(
        Enum("Admin", "Recruiter", "Candidate", name="user_roles"),
        nullable=False,
        default="Candidate"
    )

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
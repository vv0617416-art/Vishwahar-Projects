from enum import Enum

from sqlalchemy import Boolean, Column, DateTime, Enum as SQLEnum
from sqlalchemy import Integer, String
from sqlalchemy.sql import func

from app.core.database import Base


class UserRole(str, Enum):
    PARTICIPANT = "participant"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True,
    )

    hashed_password = Column(String(255), nullable=False)

    role = Column(
        SQLEnum(UserRole),
        nullable=False,
        default=UserRole.PARTICIPANT,
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
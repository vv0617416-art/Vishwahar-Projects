from sqlalchemy import Column, Integer, String, DateTime, Enum
from sqlalchemy.sql import func

from app.core.database import Base


class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(150), unique=True, index=True, nullable=False)

    password = Column(String(255), nullable=False)

    role = Column(
        Enum("Admin", "Customer", name="user_role"),
        nullable=False,
        default="Customer"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
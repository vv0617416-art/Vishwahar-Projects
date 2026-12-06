from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.core.database import Base


class Profile(Base):

    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, unique=True, nullable=False, index=True)

    full_name = Column(String(100), nullable=False)

    phone = Column(String(15), nullable=True)

    profile_type = Column(String(20), nullable=False)

    created_at = Column(DateTime, server_default=func.now())

    addresses = relationship(
        "Address",
        back_populates="profile",
        cascade="all, delete-orphan"
    )
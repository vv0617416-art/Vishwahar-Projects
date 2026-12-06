from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(150), unique=True, nullable=False, index=True)

    hashed_password = Column(String(255), nullable=False)

    role = Column(String(50), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    bookings = relationship(
        "Booking",
        back_populates="customer",
        cascade="all, delete-orphan"
    )
    
    tour_guide = relationship(
    "TourGuide",
    back_populates="user",
    uselist=False,
    cascade="all, delete-orphan"
    )
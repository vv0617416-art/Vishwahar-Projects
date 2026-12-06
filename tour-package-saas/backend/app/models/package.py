from sqlalchemy import Column, Integer, String, Text, DECIMAL, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class TourPackage(Base):
    __tablename__ = "tour_packages"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)

    destination = Column(String(100), nullable=False)

    description = Column(Text, nullable=False)

    duration = Column(String(50), nullable=False)

    package_price = Column(DECIMAL(10, 2), nullable=False)

    max_capacity = Column(Integer, nullable=False)

    available_slots = Column(Integer, nullable=False)

    image_url = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    bookings = relationship(
        "Booking",
        back_populates="package",
        cascade="all, delete-orphan"
    )
    guide_assignments = relationship(
    "GuideAssignment",
    back_populates="package",
    cascade="all, delete-orphan" 
    ) 
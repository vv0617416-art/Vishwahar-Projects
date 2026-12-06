from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, DateTime
from datetime import datetime

from app.db.database import Base


class TourPackage(Base):
    __tablename__ = "tour_packages"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False
    )
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    destination_id = Column(
        Integer,
        ForeignKey("destinations.id"),
        nullable=False
    )
    price = Column(Float, nullable=False)
    duration_days = Column(Integer, nullable=False)
    max_capacity = Column(Integer, nullable=False)
    available_slots = Column(Integer, nullable=False)
    status = Column(String(50), default="Draft")
    created_at = Column(DateTime, default=datetime.utcnow)
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class ClassBooking(Base):
    __tablename__ = "class_bookings"

    id = Column(Integer, primary_key=True, index=True)
    class_id = Column(Integer, ForeignKey("fitness_classes.id"), nullable=False)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    booking_status = Column(String(30), default="Booked")
    booked_at = Column(DateTime, default=datetime.utcnow)

    fitness_class = relationship("FitnessClass")
    member = relationship("Member")
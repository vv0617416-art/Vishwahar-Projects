from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    class_id = Column(Integer, ForeignKey("fitness_classes.id"), nullable=False)
    check_in_time = Column(DateTime, default=datetime.utcnow)
    check_in_method = Column(String(30), nullable=False)

    member = relationship("Member")
    fitness_class = relationship("FitnessClass")
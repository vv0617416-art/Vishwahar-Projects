from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    trainer_id = Column(Integer, ForeignKey("trainers.id"), nullable=False)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(Text)
    document_url = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)

    trainer = relationship("Trainer")
    member = relationship("Member")
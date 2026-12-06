from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class Course(Base):
    __tablename__ = "courses"

    id            = Column(Integer, primary_key=True, index=True)
    title         = Column(String(255), nullable=False)
    description   = Column(Text, nullable=True)
    price         = Column(Integer, default=0)
    thumbnail_url = Column(String(500), nullable=True)
    category      = Column(String(100), nullable=True)
    created_by    = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at    = Column(DateTime, default=datetime.utcnow)

    creator     = relationship("User")
    enrollments = relationship("Enrollment", back_populates="course")
    lessons     = relationship("Lesson", back_populates="course", order_by="Lesson.order", cascade="all, delete-orphan")

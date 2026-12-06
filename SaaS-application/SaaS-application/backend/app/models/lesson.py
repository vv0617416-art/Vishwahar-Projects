from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class Lesson(Base):
    __tablename__ = "lessons"

    id          = Column(Integer, primary_key=True, index=True)
    course_id   = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    title       = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    video_url   = Column(String(1000), nullable=True)  
    order       = Column(Integer, default=0)            
    is_free     = Column(Boolean, default=False)         
    created_at  = Column(DateTime, default=datetime.utcnow)

    course = relationship("Course", back_populates="lessons")

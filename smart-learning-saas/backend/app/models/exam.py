from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.base import Base


class Exam(Base):
    __tablename__ = "exams"

    id = Column(Integer, primary_key=True, index=True)

    course_id = Column(
        Integer,
        ForeignKey("courses.id"),
        nullable=False,
    )

    title = Column(String(255), nullable=False)

    description = Column(String(500), nullable=True)

    duration = Column(Integer, nullable=False)

    total_marks = Column(Integer, nullable=False)

    start_time = Column(DateTime, nullable=True)

    end_time = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    course = relationship("Course")

    questions = relationship(
        "ExamQuestion",
        back_populates="exam",
        cascade="all, delete",
    )

    attempts = relationship(
        "ExamAttempt",
        back_populates="exam",
        cascade="all, delete",
    )
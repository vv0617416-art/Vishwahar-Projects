from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.base import Base


class ExamAttempt(Base):
    __tablename__ = "exam_attempts"

    id = Column(Integer, primary_key=True, index=True)

    exam_id = Column(
        Integer,
        ForeignKey("exams.id"),
        nullable=False,
    )

    student_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    score = Column(Integer, default=0)

    total_marks = Column(Integer, default=0)

    percentage = Column(Float, default=0.0)

    submitted_at = Column(
        DateTime,
        default=datetime.utcnow,
    )

    exam = relationship(
        "Exam",
        back_populates="attempts",
    )

    student = relationship("User")

    submissions = relationship(
        "ExamSubmission",
        back_populates="attempt",
        cascade="all, delete",
    )
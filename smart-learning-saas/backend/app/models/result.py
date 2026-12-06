from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey
from datetime import datetime

from app.db.base import Base


class Result(Base):
    __tablename__ = "results"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    course_id = Column(
        Integer,
        ForeignKey("courses.id"),
        nullable=False,
    )

    quiz_score = Column(Float, default=0)

    exam_score = Column(Float, default=0)

    assignment_score = Column(Float, default=0)

    total_score = Column(Float, default=0)

    grade = Column(String(5))

    status = Column(String(20), default="Pending")

    published = Column(Boolean, default=False)

    published_at = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
    )
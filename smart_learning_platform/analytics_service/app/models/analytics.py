
from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func

from app.core.database import Base


class Analytics(Base):
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True)

    report_type = Column(String(100), nullable=False)

    total_users = Column(Integer, default=0)
    total_students = Column(Integer, default=0)
    total_instructors = Column(Integer, default=0)

    total_courses = Column(Integer, default=0)
    total_enrollments = Column(Integer, default=0)

    total_assessments = Column(Integer, default=0)
    total_submissions = Column(Integer, default=0)

    additional_data = Column(JSON, nullable=True)

    generated_at = Column(
        DateTime,
        server_default=func.now()
    )

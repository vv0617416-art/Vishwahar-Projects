from datetime import datetime

from sqlalchemy import Column, Integer, String, Text, DateTime, JSON

from app.db.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    department = Column(String(100), nullable=False)
    location = Column(String(150), nullable=False)
    experience_level = Column(String(100), nullable=False)
    required_skills = Column(JSON, nullable=False)
    description = Column(Text, nullable=False)

    status = Column(
        String(20),
        nullable=False,
        default="Draft",
        index=True
    )

    recruiter_id = Column(Integer, nullable=False, index=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )
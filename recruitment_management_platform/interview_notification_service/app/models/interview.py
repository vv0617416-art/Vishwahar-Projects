from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.db.database import Base


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, nullable=False, index=True)
    candidate_id = Column(Integer, nullable=False, index=True)
    recruiter_id = Column(Integer, nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    meeting_link = Column(String(500), nullable=True)
    status = Column(String(20), nullable=False, default="Scheduled")
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
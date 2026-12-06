from sqlalchemy import Column, Integer, Float, String, JSON

from app.db.database import Base


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, unique=True, index=True, nullable=False)
    skills = Column(JSON, nullable=False, default=list)
    experience_years = Column(Float, nullable=False, default=0)
    resume_reference = Column(String(500), nullable=True)
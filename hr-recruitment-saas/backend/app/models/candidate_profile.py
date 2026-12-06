from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
)

from app.db.database import Base


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True,
    )

    phone = Column(
        String(20),
        nullable=False,
    )

    experience = Column(
        String(100),
        nullable=False,
    )

    skills = Column(
        String(500),
        nullable=False,
    )

    resume_url = Column(
        String(500),
        nullable=True,
    )
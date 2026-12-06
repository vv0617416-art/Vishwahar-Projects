from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class SurveyReport(Base):
    __tablename__ = "survey_reports"

    id = Column(Integer, primary_key=True, index=True)

    claim_id = Column(
        Integer,
        ForeignKey("claims.id"),
        nullable=False,
        unique=True,
        index=True
    )

    surveyor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    report_url = Column(
        String(500),
        nullable=False
    )

    recommendation = Column(
        String(50),
        nullable=False
    )

    claim = relationship(
        "Claim",
        back_populates="survey_report"
    )

    surveyor = relationship(
        "User",
        back_populates="survey_reports",
        foreign_keys=[surveyor_id]
    )
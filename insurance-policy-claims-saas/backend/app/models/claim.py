from sqlalchemy import (
    Column,
    Integer,
    Numeric,
    DateTime,
    String,
    Text,
    ForeignKey
)
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class Claim(Base):
    __tablename__ = "claims"

    id = Column(Integer, primary_key=True, index=True)

    policy_id = Column(
        Integer,
        ForeignKey("customer_policies.id"),
        nullable=False,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    surveyor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    claim_reason = Column(
        Text,
        nullable=False
    )

    claim_amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    status = Column(
        String(50),
        nullable=False,
        default="Submitted"
    )

    submitted_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    policy = relationship(
        "CustomerPolicy",
        back_populates="claims"
    )

    customer = relationship(
        "User",
        back_populates="claims",
        foreign_keys=[customer_id]
    )

    surveyor = relationship(
        "User",
        foreign_keys=[surveyor_id]
    )

    survey_report = relationship(
        "SurveyReport",
        back_populates="claim",
        uselist=False,
        cascade="all, delete-orphan"
    )

    settlement = relationship(
        "Settlement",
        back_populates="claim",
        uselist=False,
        cascade="all, delete-orphan"
    )
    
    evidence_url = Column(
    String(500),
    nullable=True
)
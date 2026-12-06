from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class InsuranceCompany(Base):
    __tablename__ = "insurance_companies"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(150), nullable=False)
    subscription_plan = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship(
        "User",
        back_populates="company",
        cascade="all, delete-orphan"
    )

    policy_plans = relationship(
        "PolicyPlan",
        back_populates="company",
        cascade="all, delete-orphan"
    )
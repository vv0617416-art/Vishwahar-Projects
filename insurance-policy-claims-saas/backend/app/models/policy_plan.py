from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    ForeignKey
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class PolicyPlan(Base):
    __tablename__ = "policy_plans"

    id = Column(Integer, primary_key=True, index=True)

    company_id = Column(
        Integer,
        ForeignKey("insurance_companies.id"),
        nullable=False,
        index=True
    )

    policy_name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)

    premium_amount = Column(
        Numeric(10, 2),
        nullable=False
    )

    coverage_amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    duration = Column(Integer, nullable=False)

    company = relationship(
        "InsuranceCompany",
        back_populates="policy_plans"
    )

    customer_policies = relationship(
        "CustomerPolicy",
        back_populates="policy_plan"
    )
    
    insurance_document_url = Column(
    String(500),
    nullable=True
    )
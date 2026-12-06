from sqlalchemy import (
    Column,
    Integer,
    Date,
    String,
    ForeignKey
)
from sqlalchemy.orm import relationship

from app.db.database import Base


class CustomerPolicy(Base):
    __tablename__ = "customer_policies"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    policy_plan_id = Column(
        Integer,
        ForeignKey("policy_plans.id"),
        nullable=False,
        index=True
    )

    start_date = Column(Date, nullable=False)
    expiry_date = Column(Date, nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="Active"
    )

    customer = relationship(
        "User",
        back_populates="customer_policies",
        foreign_keys=[customer_id]
    )

    policy_plan = relationship(
        "PolicyPlan",
        back_populates="customer_policies"
    )

    premium_payments = relationship(
        "PremiumPayment",
        back_populates="policy",
        cascade="all, delete-orphan"
    )

    claims = relationship(
        "Claim",
        back_populates="policy",
        cascade="all, delete-orphan"
    )
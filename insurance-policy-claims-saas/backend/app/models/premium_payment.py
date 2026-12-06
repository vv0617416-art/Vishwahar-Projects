from sqlalchemy import (
    Column,
    Integer,
    Numeric,
    DateTime,
    String,
    ForeignKey
)
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class PremiumPayment(Base):
    __tablename__ = "premium_payments"

    id = Column(Integer, primary_key=True, index=True)

    policy_id = Column(
        Integer,
        ForeignKey("customer_policies.id"),
        nullable=False,
        index=True
    )

    amount = Column(
        Numeric(10, 2),
        nullable=False
    )

    payment_date = Column(
        DateTime,
        default=datetime.utcnow
    )

    stripe_payment_id = Column(
        String(255),
        nullable=True
    )

    status = Column(
        String(50),
        nullable=False,
        default="Pending"
    )

    policy = relationship(
        "CustomerPolicy",
        back_populates="premium_payments"
    )
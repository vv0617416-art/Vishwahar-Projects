from enum import Enum

from sqlalchemy import Column, DateTime, Enum as SQLEnum
from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class PaymentStatus(str, Enum):
    PENDING = "pending"
    SUCCESS = "success"
    FAILED = "failed"
    REFUNDED = "refunded"


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    registration_id = Column(
        Integer,
        ForeignKey("registrations.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    stripe_session_id = Column(
        String(255),
        unique=True,
        nullable=True,
        index=True,
    )

    stripe_payment_intent_id = Column(
        String(255),
        unique=True,
        nullable=True,
        index=True,
    )

    amount = Column(
        Integer,
        nullable=False,
    )

    currency = Column(
        String(10),
        nullable=False,
        default="inr",
    )

    status = Column(
        SQLEnum(PaymentStatus),
        nullable=False,
        default=PaymentStatus.PENDING,
        index=True,
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    registration = relationship(
        "Registration",
        backref="payment",
    )
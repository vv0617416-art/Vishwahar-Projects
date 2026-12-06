import enum

from sqlalchemy import (
    Column, Integer, String, Numeric,
    Enum, DateTime, ForeignKey
)
from sqlalchemy.sql import func

from app.core.database import Base


class PaymentStatus(str, enum.Enum):
    Pending = "Pending"
    Succeeded = "Succeeded"
    Failed = "Failed"


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    subscription_id = Column(Integer, nullable=False, unique=True)
    customer_id = Column(Integer, nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String(10), default="inr")

    stripe_session_id = Column(String(255), unique=True, nullable=True)
    stripe_payment_intent_id = Column(String(255), nullable=True)

    status = Column(
        Enum(PaymentStatus),
        default=PaymentStatus.Pending,
        nullable=False
    )

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )


class ProcessedWebhook(Base):
    __tablename__ = "processed_webhooks"

    id = Column(Integer, primary_key=True, index=True)
    stripe_event_id = Column(String(255), unique=True, nullable=False)
    processed_at = Column(DateTime, server_default=func.now())
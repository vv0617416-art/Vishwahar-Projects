import enum
from sqlalchemy import (
    Column, Integer, String, Numeric, DateTime,
    Enum, ForeignKey
)
from sqlalchemy.sql import func
from app.core.database import Base


class SubscriptionStatus(str, enum.Enum):
    Pending = "Pending"
    Active = "Active"
    Expired = "Expired"
    Cancelled = "Cancelled"


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, nullable=False, index=True)
    plan_id = Column(Integer, nullable=False)
    plan_name = Column(String(100), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    duration = Column(String(20), nullable=False)

    status = Column(
        Enum(SubscriptionStatus),
        default=SubscriptionStatus.Pending,
        nullable=False
    )

    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)

    created_at = Column(DateTime, server_default=func.now())
from sqlalchemy import Column, Integer, String, Float, Boolean, Text
from app.db.database import Base


class SubscriptionPlan(Base):
    __tablename__ = "subscription_plans"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    description = Column(Text, nullable=True)

    price = Column(Float, nullable=False, default=0)

    duration_days = Column(Integer, nullable=False, default=30)

    max_events = Column(Integer, nullable=False, default=5)

    status = Column(
        String(20),
        nullable=False,
        default="active"
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True
    )

from sqlalchemy import Column, Integer, Float, String, DateTime, Text
from sqlalchemy.sql import func

from app.core.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, nullable=False, index=True)
    customer_id = Column(Integer, nullable=False, index=True)

    amount = Column(Float, nullable=False)

    payment_method = Column(String(30), nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="Pending"
    )

    transaction_id = Column(
        String(100),
        unique=True,
        nullable=False
    )

    stripe_session_id = Column(
        String(255),
        unique=True,
        nullable=True
    )

    stripe_payment_intent_id = Column(
        String(255),
        nullable=True
    )

    checkout_url = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

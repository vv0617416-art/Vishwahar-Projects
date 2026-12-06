from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from datetime import datetime

from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(
        Integer,
        ForeignKey("bookings.id"),
        nullable=False
    )
    stripe_payment_id = Column(String(255), nullable=True)
    amount = Column(Float, nullable=False)
    payment_type = Column(String(50), nullable=False)
    status = Column(String(50), nullable=False)
    paid_at = Column(DateTime, nullable=True)
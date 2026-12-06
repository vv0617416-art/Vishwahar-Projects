from datetime import datetime

from sqlalchemy import Column, Integer, Numeric, DateTime
from app.core.database import Base


class Analytics(Base):
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True)

    total_events = Column(Integer, default=0)
    total_bookings = Column(Integer, default=0)

    total_revenue = Column(Numeric(12, 2), default=0)

    pending_bookings = Column(Integer, default=0)
    confirmed_bookings = Column(Integer, default=0)
    cancelled_bookings = Column(Integer, default=0)

    created_at = Column(DateTime, default=datetime.utcnow)
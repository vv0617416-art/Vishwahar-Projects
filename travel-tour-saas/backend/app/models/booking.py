from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from datetime import datetime

from app.db.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(
        Integer,
        ForeignKey("customers.id"),
        nullable=False
    )
    tour_package_id = Column(
        Integer,
        ForeignKey("tour_packages.id"),
        nullable=False
    )
    number_of_people = Column(Integer, nullable=False)
    total_amount = Column(Float, nullable=False)
    paid_amount = Column(Float, default=0)
    remaining_amount = Column(Float, default=0)
    booking_status = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=datetime.utcnow)
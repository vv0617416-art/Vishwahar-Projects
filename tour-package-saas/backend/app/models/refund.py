from sqlalchemy import Column, Integer, ForeignKey, String, DECIMAL, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Refund(Base):
    __tablename__ = "refunds"

    id = Column(Integer, primary_key=True, index=True)

    booking_id = Column(
        Integer,
        ForeignKey("bookings.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    stripe_refund_id = Column(
        String(255),
        unique=True,
        nullable=True
    )

    refund_amount = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    refund_status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    booking = relationship(
        "Booking",
        back_populates="refund"
    )
from sqlalchemy import Column, Integer, ForeignKey, DateTime, DECIMAL, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    package_id = Column(
        Integer,
        ForeignKey("tour_packages.id", ondelete="CASCADE"),
        nullable=False
    )

    travelers_count = Column(
        Integer,
        nullable=False
    )

    total_amount = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    booking_status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    payment_status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # Relationships

    customer = relationship(
        "User",
        back_populates="bookings"
    )

    package = relationship(
        "TourPackage",
        back_populates="bookings"
    )

    travelers = relationship(
        "Traveler",
        back_populates="booking",
        cascade="all, delete-orphan"
    )

    payment = relationship(
        "Payment",
        back_populates="booking",
        uselist=False,
        cascade="all, delete-orphan"
    )

    refund = relationship(
        "Refund",
        back_populates="booking",
        uselist=False,
        cascade="all, delete-orphan"
    )
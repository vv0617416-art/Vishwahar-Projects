from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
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
        ForeignKey("users.id"),
        nullable=False
    )

    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )

    ticket_type_id = Column(
        Integer,
        ForeignKey("ticket_types.id"),
        nullable=False
    )

    total_amount = Column(
        Float,
        nullable=False
    )

    payment_status = Column(
        String(50),
        default="pending"
    )

    booking_status = Column(
        String(50),
        default="booked"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # ==========================
    # User Relationship
    # ==========================

    customer = relationship(
        "User",
        back_populates="bookings"
    )

    # ==========================
    # Event Relationship
    # ==========================

    event = relationship(
        "Event",
        back_populates="bookings"
    )

    # ==========================
    # Ticket Type Relationship
    # ==========================

    ticket_type = relationship(
        "TicketType",
        back_populates="bookings"
    )

    # ==========================
    # Tickets Relationship
    # ==========================

    tickets = relationship(
        "Ticket",
        back_populates="booking",
        cascade="all, delete"
    )

    # ==========================
    # Payment Relationship
    # ==========================

    payment = relationship(
        "Payment",
        back_populates="booking",
        uselist=False,
        cascade="all, delete"
    )
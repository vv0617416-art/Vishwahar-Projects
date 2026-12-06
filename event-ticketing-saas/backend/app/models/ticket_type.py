from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class TicketType(Base):
    __tablename__ = "ticket_types"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )

    name = Column(
        String(100),
        nullable=False
    )

    price = Column(
        Float,
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    # Event relationship
    event = relationship(
        "Event",
        back_populates="ticket_types"
    )

    # Booking relationship
    bookings = relationship(
        "Booking",
        back_populates="ticket_type"
    )

    # Ticket relationship
    tickets = relationship(
        "Ticket",
        back_populates="ticket_type"
    )
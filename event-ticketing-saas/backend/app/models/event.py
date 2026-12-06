from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False
    )

    title = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    venue = Column(
        String(255),
        nullable=False
    )

    event_date = Column(
        DateTime,
        nullable=False
    )

    capacity = Column(
        Integer,
        nullable=False
    )

    banner_image = Column(
        String(500),
        nullable=True
    )

    status = Column(
        String(50),
        default="draft"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    organization = relationship(
        "Organization",
        back_populates="events"
    )

    ticket_types = relationship(
        "TicketType",
        back_populates="event",
        cascade="all, delete"
    )

    bookings = relationship(
        "Booking",
        back_populates="event",
        cascade="all, delete"
    )

    staff = relationship(
        "EventStaff",
        back_populates="event",
        cascade="all, delete"
    )
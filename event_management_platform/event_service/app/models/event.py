from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Date,
    Time,
    DateTime,
    Numeric,
    Enum,
    CheckConstraint
)
from sqlalchemy.sql import func

from app.core.database import Base


class Event(Base):

    __tablename__ = "events"

    __table_args__ = (
        CheckConstraint(
            "total_tickets >= 0",
            name="check_total_tickets"
        ),
        CheckConstraint(
            "available_tickets >= 0 AND available_tickets <= total_tickets",
            name="check_available_tickets"
        ),
        CheckConstraint(
            "ticket_price >= 0",
            name="check_ticket_price"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(150),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    venue = Column(
        String(200),
        nullable=False
    )

    date = Column(
        Date,
        nullable=False
    )

    time = Column(
        Time,
        nullable=False
    )

    ticket_price = Column(
        Numeric(10, 2),
        nullable=False
    )

    total_tickets = Column(
        Integer,
        nullable=False
    )

    available_tickets = Column(
        Integer,
        nullable=False
    )

    status = Column(
        Enum(
            "Published",
            "Cancelled",
            name="event_status"
        ),
        nullable=False,
        default="Published"
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
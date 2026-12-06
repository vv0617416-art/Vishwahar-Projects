from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    booking_id = Column(
        Integer,
        ForeignKey("bookings.id"),
        nullable=False
    )

    ticket_type_id = Column(
        Integer,
        ForeignKey("ticket_types.id"),
        nullable=False
    )

    qr_code = Column(
        String(500),
        nullable=True
    )

    ticket_pdf = Column(
        String(500),
        nullable=True
    )

    is_used = Column(
        Boolean,
        default=False
    )

    booking = relationship(
        "Booking",
        back_populates="tickets"
    )

    ticket_type = relationship(
        "TicketType",
        back_populates="tickets"
    )
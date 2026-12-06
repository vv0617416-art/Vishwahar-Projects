from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    DateTime
)

from datetime import datetime

from app.db.database import Base


class Booking(Base):

    __tablename__ = "bookings"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    event_id = Column(
        Integer,
        ForeignKey("events.id")
    )

    quantity = Column(Integer)

    total_price = Column(Float)

    status = Column(String(50))

    booked_at = Column(
        DateTime,
        default=datetime.utcnow
    )
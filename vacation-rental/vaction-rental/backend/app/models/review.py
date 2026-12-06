from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    Text,
    DateTime
)

from datetime import datetime

from app.core.database import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True)

    property_id = Column(
        Integer,
        ForeignKey("properties.id")
    )

    guest_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    booking_id = Column(
        Integer,
        ForeignKey("bookings.id")
    )

    rating = Column(Integer)

    comment = Column(Text)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
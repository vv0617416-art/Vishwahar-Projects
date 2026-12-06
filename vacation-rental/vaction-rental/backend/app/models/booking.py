from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    Date,
    Float,
    String,
    DateTime
)

from datetime import datetime

from app.core.database import Base

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)

    property_id = Column(
        Integer,
        ForeignKey("properties.id")
    )

    guest_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    check_in_date = Column(Date)

    check_out_date = Column(Date)

    guest_count = Column(Integer, default=1)

    total_amount = Column(Float)

    status = Column(
        String(50),
        default="pending"
    )

    payment_status = Column(
        String(50),
        default="pending"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

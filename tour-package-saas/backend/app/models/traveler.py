from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Traveler(Base):
    __tablename__ = "travelers"

    id = Column(Integer, primary_key=True, index=True)

    booking_id = Column(
        Integer,
        ForeignKey("bookings.id", ondelete="CASCADE"),
        nullable=False
    )

    full_name = Column(String(100), nullable=False)

    age = Column(Integer, nullable=False)

    passport_number = Column(
        String(50),
        nullable=False
    )

    document_url = Column(
        String(255),
        nullable=True
    )

    booking = relationship(
        "Booking",
        back_populates="travelers"
    )
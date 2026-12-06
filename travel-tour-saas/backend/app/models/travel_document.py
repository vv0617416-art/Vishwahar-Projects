from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime

from app.db.database import Base


class TravelDocument(Base):
    __tablename__ = "travel_documents"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(
        Integer,
        ForeignKey("bookings.id"),
        nullable=False
    )
    document_type = Column(String(100), nullable=False)
    file_url = Column(String(500), nullable=False)
    uploaded_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    created_at = Column(DateTime, default=datetime.utcnow)
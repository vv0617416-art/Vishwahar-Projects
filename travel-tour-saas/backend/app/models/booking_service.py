from sqlalchemy import Column, Integer, Float, String, Date, ForeignKey

from app.db.database import Base


class BookingService(Base):
    __tablename__ = "booking_services"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(
        Integer,
        ForeignKey("bookings.id"),
        nullable=False
    )
    vendor_id = Column(
        Integer,
        ForeignKey("vendors.id"),
        nullable=False
    )
    service_type = Column(String(100), nullable=False)
    service_date = Column(Date, nullable=False)
    cost = Column(Float, nullable=False)
    status = Column(String(50), nullable=False)
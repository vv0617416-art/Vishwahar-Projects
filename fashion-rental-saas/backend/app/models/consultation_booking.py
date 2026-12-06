from sqlalchemy import Column, Integer, Date, Time, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class ConsultationBooking(Base):
    __tablename__ = "consultation_bookings"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(Integer, ForeignKey("users.id"))

    stylist_id = Column(Integer, ForeignKey("stylists.id"))

    booking_date = Column(Date)

    booking_time = Column(Time)

    status = Column(String(50), default="scheduled")

    customer = relationship("User")
    stylist = relationship("Stylist")
    
    
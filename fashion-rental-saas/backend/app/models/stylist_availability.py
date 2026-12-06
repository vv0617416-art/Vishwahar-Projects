from sqlalchemy import Column, Integer, Date, Time, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class StylistAvailability(Base):
    __tablename__ = "stylist_availability"

    id = Column(Integer, primary_key=True, index=True)

    stylist_id = Column(Integer, ForeignKey("stylists.id"))

    available_date = Column(Date)

    available_time = Column(Time)

    stylist = relationship("Stylist")
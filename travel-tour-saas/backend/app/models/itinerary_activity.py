from sqlalchemy import Column, Integer, String, Text, Time, ForeignKey

from app.db.database import Base


class ItineraryActivity(Base):
    __tablename__ = "itinerary_activities"

    id = Column(Integer, primary_key=True, index=True)
    tour_day_id = Column(
        Integer,
        ForeignKey("tour_days.id"),
        nullable=False
    )
    activity_name = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False)
    start_time = Column(Time, nullable=True)
    end_time = Column(Time, nullable=True)
    description = Column(Text, nullable=True)
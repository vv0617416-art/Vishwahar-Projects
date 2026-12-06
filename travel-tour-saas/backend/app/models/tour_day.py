from sqlalchemy import Column, Integer, String, Text, ForeignKey

from app.db.database import Base


class TourDay(Base):
    __tablename__ = "tour_days"

    id = Column(Integer, primary_key=True, index=True)
    tour_package_id = Column(
        Integer,
        ForeignKey("tour_packages.id"),
        nullable=False
    )
    day_number = Column(Integer, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
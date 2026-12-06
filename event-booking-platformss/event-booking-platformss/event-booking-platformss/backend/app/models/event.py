from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime
)

from app.db.database import Base


class Event(Base):

    __tablename__ = "events"

    id = Column(Integer, primary_key=True)

    title = Column(String(255))

    description = Column(String(500))

    location = Column(String(255))

    image = Column(String(500))

    event_date = Column(DateTime)

    total_tickets = Column(Integer)

    available_tickets = Column(Integer)

    ticket_price = Column(Float)
    

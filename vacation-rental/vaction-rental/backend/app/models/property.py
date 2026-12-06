from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    ForeignKey,
    DateTime
)

from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base

class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)

    host_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    title = Column(String(255))

    description = Column(Text)

    location = Column(String(255))

    price_per_night = Column(Float)

    max_guests = Column(Integer)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    host = relationship("User")
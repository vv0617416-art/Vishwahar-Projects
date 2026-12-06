from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class EventStaff(Base):
    __tablename__ = "event_staff"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False
    )

    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True
    )

    designation = Column(
        String(100),
        nullable=False
    )

    organization = relationship(
        "Organization",
        back_populates="staff"
    )

    event = relationship(
        "Event",
        back_populates="staff"
    )

    user = relationship(
        "User",
        back_populates="staff"
    )
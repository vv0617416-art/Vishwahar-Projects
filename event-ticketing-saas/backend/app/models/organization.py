from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)

    organization_name = Column(
        String(255),
        nullable=False
    )

    subscription_plan = Column(
        String(100),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    users = relationship(
        "User",
        back_populates="organization",
        cascade="all, delete"
    )

    events = relationship(
        "Event",
        back_populates="organization",
        cascade="all, delete"
    )

    staff = relationship(
        "EventStaff",
        back_populates="organization",
        cascade="all, delete"
    )
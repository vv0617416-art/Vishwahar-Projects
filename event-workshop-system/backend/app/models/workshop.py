from enum import Enum

from sqlalchemy import Column, Date, DateTime, Enum as SQLEnum
from sqlalchemy import Integer, String, Text, Time
from sqlalchemy.sql import func

from app.core.database import Base


class WorkshopStatus(str, Enum):
    UPCOMING = "upcoming"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Workshop(Base):
    __tablename__ = "workshops"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(
        String(200),
        nullable=False,
        index=True,
    )

    description = Column(
        Text,
        nullable=False,
    )

    speaker = Column(
        String(150),
        nullable=False,
    )

    date = Column(
        Date,
        nullable=False,
        index=True,
    )

    start_time = Column(
        Time,
        nullable=False,
    )

    end_time = Column(
        Time,
        nullable=False,
    )

    price = Column(
        Integer,
        nullable=False,
    )

    capacity = Column(
        Integer,
        nullable=False,
    )

    available_seats = Column(
        Integer,
        nullable=False,
    )

    status = Column(
        SQLEnum(WorkshopStatus),
        nullable=False,
        default=WorkshopStatus.UPCOMING,
        index=True,
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
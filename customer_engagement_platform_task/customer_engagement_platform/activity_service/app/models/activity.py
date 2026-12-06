from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    Integer,
    String,
    Text,
)

from app.db.database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    activity_type = Column(
        String(30),
        nullable=False,
    )

    status = Column(
        String(30),
        default="Pending",
        nullable=False,
    )

    customer_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    deal_id = Column(
        Integer,
        nullable=True,
        index=True,
    )

    owner_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    scheduled_at = Column(
        DateTime,
        nullable=False,
    )

    completed_at = Column(
        DateTime,
        nullable=True,
    )

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
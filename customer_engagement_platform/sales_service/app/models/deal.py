from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)

from app.db.database import Base


class Deal(Base):
    __tablename__ = "deals"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    customer_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    owner_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    value = Column(
        Numeric(12, 2),
        nullable=False,
        default=0,
    )

    stage = Column(
        String(30),
        nullable=False,
        default="Lead",
    )

    expected_close_date = Column(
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
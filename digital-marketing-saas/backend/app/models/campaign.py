from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Date,
    DateTime,
    ForeignKey
)

from datetime import datetime

from app.db.database import Base


class Campaign(Base):
    __tablename__ = "campaigns"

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

    client_id = Column(
        Integer,
        ForeignKey("clients.id"),
        nullable=False
    )

    marketing_manager_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    name = Column(
        String(100),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    media_url = Column(
        String(500),
        nullable=True
    )

    budget = Column(
        Float,
        default=0
    )

    start_date = Column(
        Date,
        nullable=False
    )

    end_date = Column(
        Date,
        nullable=False
    )

    status = Column(
        String(50),
        default="Draft"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
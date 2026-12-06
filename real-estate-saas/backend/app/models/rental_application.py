from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.base import Base


class RentalApplication(Base):
    __tablename__ = "rental_applications"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    property_id = Column(
        Integer,
        ForeignKey("properties.id"),
        nullable=False
    )

    tenant_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    application_status = Column(
        String(30),
        default="pending"
    )

    submitted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    property = relationship(
        "Property",
        back_populates="applications"
    )

    tenant = relationship(
        "User",
        back_populates="applications"
    )
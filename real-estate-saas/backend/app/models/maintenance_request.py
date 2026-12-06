from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.base import Base


class MaintenanceRequest(Base):
    __tablename__ = "maintenance_requests"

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

    issue_title = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    priority = Column(
        String(30),
        default="medium"
    )

    status = Column(
        String(30),
        default="open"
    )

    assigned_staff_id = Column(
        Integer,
        ForeignKey("maintenance_staff.id"),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    property = relationship(
        "Property",
        back_populates="maintenance_requests"
    )

    tenant = relationship(
        "User",
        back_populates="maintenance_requests"
    )

    assigned_staff = relationship(
        "MaintenanceStaff",
        back_populates="requests"
    )
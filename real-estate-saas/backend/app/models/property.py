from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime,
    DECIMAL
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    address = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)

    monthly_rent = Column(DECIMAL(10, 2), nullable=False)
    security_deposit = Column(DECIMAL(10, 2), nullable=False)

    bedrooms = Column(Integer, nullable=False)
    bathrooms = Column(Integer, nullable=False)

    status = Column(String(30), default="available")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    owner = relationship(
        "User",
        back_populates="properties"
    )
    
    images = relationship(
    "PropertyImage",
    back_populates="property",
    cascade="all, delete-orphan"
    )
    
    applications = relationship(
    "RentalApplication",
    back_populates="property",
    cascade="all, delete-orphan"
    )
    leases = relationship(
    "Lease",
    back_populates="property",
    cascade="all, delete-orphan"
    )
    maintenance_requests = relationship(
    "MaintenanceRequest",
    back_populates="property",
    cascade="all, delete-orphan"
)
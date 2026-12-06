from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)

    email = Column(String(100), unique=True, nullable=False, index=True)

    hashed_password = Column(String(255), nullable=False)

    role = Column(String(30), nullable=False)

    phone = Column(String(20), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # Relationship with Property
    properties = relationship(
        "Property",
        back_populates="owner",
        cascade="all, delete-orphan"
    )
    
    applications = relationship(
    "RentalApplication",
    back_populates="tenant",
    cascade="all, delete-orphan"
   )
    leases = relationship(
    "Lease",
    back_populates="tenant",
    cascade="all, delete-orphan"
   )
    maintenance_requests = relationship(
    "MaintenanceRequest",
    back_populates="tenant"
) 
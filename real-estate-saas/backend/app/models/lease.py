from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    Date,
    String,
    DECIMAL,
    DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.base import Base


class Lease(Base):
    __tablename__ = "leases"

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

    start_date = Column(
        Date,
        nullable=False
    )

    end_date = Column(
        Date,
        nullable=False
    )

    monthly_rent = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    lease_document_url = Column(
        String(500),
        nullable=True
    )

    status = Column(
        String(30),
        default="active"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    property = relationship(
        "Property",
        back_populates="leases"
    )

    tenant = relationship(
        "User",
        back_populates="leases"
    )
    payments = relationship(
    "RentPayment",
    back_populates="lease",
    cascade="all, delete-orphan"
)
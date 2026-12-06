from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    DECIMAL,
    String,
    DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.base import Base


class RentPayment(Base):
    __tablename__ = "rent_payments"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    lease_id = Column(
        Integer,
        ForeignKey("leases.id"),
        nullable=False
    )

    amount = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    payment_date = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    payment_status = Column(
        String(30),
        default="pending"
    )

    stripe_payment_id = Column(
        String(255),
        nullable=True
    )

    payment_type = Column(
        String(30),
        default="rent"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    lease = relationship(
        "Lease",
        back_populates="payments"
    )
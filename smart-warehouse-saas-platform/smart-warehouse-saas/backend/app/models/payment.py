from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Numeric,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    organization_id = Column(
        Integer,
        ForeignKey(
            "organizations.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True,
    )

    sales_order_id = Column(
        Integer,
        ForeignKey(
            "sales_orders.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True,
    )

    stripe_payment_id = Column(
        String(255),
        nullable=True,
    )

    amount = Column(
        Numeric(10, 2),
        nullable=False,
    )

    payment_status = Column(
        String(30),
        default="Pending",
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
    )

 

    organization = relationship(
        "Organization",
        back_populates="payments",
    )

    sales_order = relationship(
        "SalesOrder",
        back_populates="payments",
    )
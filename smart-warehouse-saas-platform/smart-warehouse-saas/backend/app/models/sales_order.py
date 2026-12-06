from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DECIMAL,
    DateTime,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class SalesOrder(Base):
    __tablename__ = "sales_orders"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    organization_id = Column(
        Integer,
        ForeignKey(
            "organizations.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    warehouse_id = Column(
        Integer,
        ForeignKey(
            "warehouses.id",
            ondelete="CASCADE"
        ),
        nullable=False,
    )

    customer_name = Column(
        String(150),
        nullable=False
    )

    total_amount = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    payment_status = Column(
        String(30),
        default="Pending"
    )

    order_status = Column(
        String(30),
        default="Pending"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

  

    organization = relationship(
        "Organization",
        back_populates="sales_orders"
    )

    warehouse = relationship(
        "Warehouse",
        back_populates="sales_orders"
    )

    payments = relationship(
        "Payment",
        back_populates="sales_order",
        cascade="all, delete-orphan"
    )
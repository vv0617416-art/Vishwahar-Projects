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


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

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

    supplier_id = Column(
        Integer,
        ForeignKey(
            "suppliers.id",
            ondelete="CASCADE"
        ),
        nullable=False,
    )

    warehouse_id = Column(
        Integer,
        ForeignKey(
            "warehouses.id",
            ondelete="CASCADE"
        ),
        nullable=False,
    )

    total_amount = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    status = Column(
        String(30),
        default="Draft"
    )

    expected_delivery_date = Column(
        DateTime,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

 

    organization = relationship(
        "Organization",
        back_populates="purchase_orders"
    )

    supplier = relationship(
        "Supplier",
        back_populates="purchase_orders"
    )

    warehouse = relationship(
        "Warehouse",
        back_populates="purchase_orders"
    )
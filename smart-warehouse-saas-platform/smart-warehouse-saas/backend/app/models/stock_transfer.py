from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class StockTransfer(Base):
    __tablename__ = "stock_transfers"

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

    from_warehouse = Column(
        Integer,
        ForeignKey(
            "warehouses.id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    to_warehouse = Column(
        Integer,
        ForeignKey(
            "warehouses.id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    product_id = Column(
        Integer,
        ForeignKey(
            "products.id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    status = Column(
        String(30),
        default="Requested"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

 

    organization = relationship(
        "Organization",
        back_populates="stock_transfers"
    )

    product = relationship(
        "Product",
        back_populates="stock_transfers"
    )

    from_warehouse_rel = relationship(
        "Warehouse",
        foreign_keys=[from_warehouse],
        back_populates="stock_transfers_from"
    )

    to_warehouse_rel = relationship(
        "Warehouse",
        foreign_keys=[to_warehouse],
        back_populates="stock_transfers_to"
    )
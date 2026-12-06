from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class Warehouse(Base):
    __tablename__ = "warehouses"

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

    warehouse_name = Column(
        String(150),
        nullable=False
    )

    address = Column(
        String(500),
        nullable=False
    )

 

    organization = relationship(
        "Organization",
        back_populates="warehouses"
    )

    users = relationship(
        "User",
        back_populates="warehouse"
    )

    products = relationship(
        "Product",
        back_populates="warehouse",
        cascade="all, delete-orphan"
    )

    purchase_orders = relationship(
        "PurchaseOrder",
        back_populates="warehouse",
        cascade="all, delete-orphan"
    )

    sales_orders = relationship(
        "SalesOrder",
        back_populates="warehouse",
        cascade="all, delete-orphan"
    )

    stock_transfers_from = relationship(
        "StockTransfer",
        foreign_keys="StockTransfer.from_warehouse",
        back_populates="from_warehouse_rel"
    )

    stock_transfers_to = relationship(
        "StockTransfer",
        foreign_keys="StockTransfer.to_warehouse",
        back_populates="to_warehouse_rel"
    )
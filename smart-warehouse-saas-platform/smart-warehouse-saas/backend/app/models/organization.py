from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    organization_name = Column(
        String(150),
        nullable=False,
        unique=True
    )

    email = Column(
        String(150),
        nullable=False,
        unique=True
    )

    phone = Column(
        String(20),
        nullable=False
    )

    address = Column(
        String(255),
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    

    users = relationship(
        "User",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    warehouses = relationship(
        "Warehouse",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    suppliers = relationship(
        "Supplier",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    products = relationship(
        "Product",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    purchase_orders = relationship(
        "PurchaseOrder",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    sales_orders = relationship(
        "SalesOrder",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    stock_transfers = relationship(
        "StockTransfer",
        back_populates="organization",
        cascade="all, delete-orphan"
    )

    payments = relationship(
        "Payment",
        back_populates="organization",
        cascade="all, delete-orphan"
    )
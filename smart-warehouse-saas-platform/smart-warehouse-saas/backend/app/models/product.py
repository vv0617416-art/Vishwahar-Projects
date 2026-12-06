from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DECIMAL,
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class Product(Base):
    __tablename__ = "products"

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
        index=True
    )

    name = Column(
        String(150),
        nullable=False
    )

    sku = Column(
        String(100),
        nullable=False,
        index=True
    )

    barcode = Column(
        String(255),
        nullable=True
    )

    qr_code = Column(
        String(255),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    price = Column(
        DECIMAL(10, 2),
        nullable=False
    )

    stock_quantity = Column(
        Integer,
        default=0
    )

    minimum_stock = Column(
        Integer,
        default=5
    )

    image_url = Column(
        String(500),
        nullable=True
    )

   

    organization = relationship(
        "Organization",
        back_populates="products"
    )

    warehouse = relationship(
        "Warehouse",
        back_populates="products"
    )

    stock_transfers = relationship(
        "StockTransfer",
        back_populates="product",
        cascade="all, delete-orphan"
    )
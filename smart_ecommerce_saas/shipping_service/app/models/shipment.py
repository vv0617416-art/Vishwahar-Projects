from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, nullable=False, unique=True, index=True)

    customer_id = Column(Integer, nullable=False, index=True)

    tracking_number = Column(String(100), unique=True, nullable=False)

    courier_name = Column(String(100), nullable=False)

    shipping_address = Column(String(500), nullable=False)

    status = Column(
        String(50),
        default="Processing",
        nullable=False
    )

    estimated_delivery = Column(DateTime, nullable=True)

    shipped_at = Column(DateTime, nullable=True)

    delivered_at = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )
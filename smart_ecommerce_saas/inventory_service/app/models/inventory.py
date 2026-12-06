from sqlalchemy import Column, Integer, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Inventory(Base):
    __tablename__ = "inventories"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(Integer, unique=True, nullable=False, index=True)

    seller_id = Column(Integer, nullable=False, index=True)

    quantity = Column(Integer, nullable=False, default=0)

    reserved_quantity = Column(Integer, nullable=False, default=0)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    @property
    def available_quantity(self):
        return self.quantity - self.reserved_quantity
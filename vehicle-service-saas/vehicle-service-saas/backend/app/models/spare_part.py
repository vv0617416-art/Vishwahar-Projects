from sqlalchemy import Column, Integer, String, Float, ForeignKey

from app.db.database import Base


class SparePart(Base):
    __tablename__ = "spare_parts"

    id = Column(Integer, primary_key=True, index=True)
    service_center_id = Column(
        Integer,
        ForeignKey("service_centers.id")
    )
    part_name = Column(String(255), nullable=False)
    stock_quantity = Column(Integer, nullable=False)

    # Minimum stock level for low stock alerts
    minimum_stock = Column(Integer, nullable=False, default=5)

    price = Column(Float, nullable=False)
from sqlalchemy import Column, Integer, ForeignKey

from app.db.database import Base


class WorkOrderPart(Base):
    __tablename__ = "work_order_parts"

    id = Column(Integer, primary_key=True, index=True)
    work_order_id = Column(Integer, ForeignKey("work_orders.id"))
    spare_part_id = Column(Integer, ForeignKey("spare_parts.id"))
    quantity = Column(Integer, nullable=False)
from sqlalchemy import Column, Integer, Float, String, ForeignKey

from app.db.database import Base


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    work_order_id = Column(Integer, ForeignKey("work_orders.id"))
    total_amount = Column(Float, nullable=False)
    payment_status = Column(String(50), nullable=False)
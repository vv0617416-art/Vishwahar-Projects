from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey

from app.db.database import Base


class WorkOrder(Base):
    __tablename__ = "work_orders"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("service_appointments.id"))
    mechanic_id = Column(Integer, ForeignKey("mechanics.id"))
    estimated_cost = Column(Float, nullable=False)
    actual_cost = Column(Float)
    notes = Column(Text)
    status = Column(String(50), nullable=False)
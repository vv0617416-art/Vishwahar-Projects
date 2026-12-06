from sqlalchemy import Column, Integer, String, DateTime, ForeignKey

from app.db.database import Base


class ServiceAppointment(Base):
    __tablename__ = "service_appointments"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"))
    customer_id = Column(Integer, ForeignKey("users.id"))
    appointment_date = Column(DateTime, nullable=False)
    service_type = Column(String(255), nullable=False)
    status = Column(String(50), nullable=False)
from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship

from app.db.base import Base


class MaintenanceStaff(Base):
    __tablename__ = "maintenance_staff"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(100), unique=True, nullable=False)

    phone = Column(String(20), nullable=False)

    requests = relationship(
        "MaintenanceRequest",
        back_populates="assigned_staff"
    )
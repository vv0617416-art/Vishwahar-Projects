from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    department_id = Column(Integer, ForeignKey("departments.id"))

    full_name = Column(String(100))
    specialization = Column(String(100))
    phone = Column(String(20))
    email = Column(String(100))

    hospital = relationship("Hospital")
    department = relationship("Department")
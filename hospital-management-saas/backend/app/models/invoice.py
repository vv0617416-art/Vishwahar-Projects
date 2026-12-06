from sqlalchemy import Column, Integer, ForeignKey, Float, String
from sqlalchemy.orm import relationship

from app.db.database import Base


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)

    hospital_id = Column(
        Integer,
        ForeignKey("hospitals.id"),
        nullable=False
    )

    patient_id = Column(
        Integer,
        ForeignKey("patients.id")
    )

    total_amount = Column(Float)
    payment_status = Column(String(50))

    hospital = relationship("Hospital")
    patient = relationship("Patient")
from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import DateTime
from sqlalchemy import String
from sqlalchemy import ForeignKey

from sqlalchemy.orm import relationship

from app.db.base import Base


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)

    patient_id = Column(
        Integer,
        ForeignKey("patient_profiles.id"),
        nullable=False
    )

    doctor_id = Column(
        Integer,
        ForeignKey("doctor_profiles.id"),
        nullable=False
    )

    appointment_date = Column(
        DateTime,
        nullable=False
    )

    status = Column(
        String(50),
        default="scheduled"
    )

    # Relationships

    patient = relationship(
        "PatientProfile",
        back_populates="appointments"
    )

    doctor = relationship(
        "DoctorProfile",
        back_populates="appointments"
    )

    prescriptions = relationship(
        "Prescription",
        back_populates="appointment"
    )

    invoices = relationship(
        "Invoice",
        back_populates="appointment"
    )
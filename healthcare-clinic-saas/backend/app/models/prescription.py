from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import ForeignKey

from sqlalchemy.orm import relationship

from app.db.base import Base


class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)

    appointment_id = Column(
        Integer,
        ForeignKey("appointments.id"),
        nullable=False
    )

    medicine_name = Column(
        String(255),
        nullable=False
    )

    dosage = Column(
        String(255),
        nullable=False
    )

    instructions = Column(
        String(500),
        nullable=False
    )

    # Relationships

    appointment = relationship(
        "Appointment",
        back_populates="prescriptions"
    )
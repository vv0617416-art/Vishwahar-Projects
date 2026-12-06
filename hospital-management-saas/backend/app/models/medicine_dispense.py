from sqlalchemy import (
    Column,
    Integer,
    DateTime,
    ForeignKey
)
from sqlalchemy.sql import func

from app.db.database import Base


class MedicineDispense(Base):
    __tablename__ = "medicine_dispense"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    hospital_id = Column(
        Integer,
        ForeignKey("hospitals.id"),
        nullable=False
    )

    patient_id = Column(
        Integer,
        ForeignKey("patients.id"),
        nullable=False
    )

    prescription_id = Column(
        Integer,
        ForeignKey("prescriptions.id"),
        nullable=False
    )

    medicine_id = Column(
        Integer,
        ForeignKey("pharmacy.id"),
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    dispensed_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    dispensed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
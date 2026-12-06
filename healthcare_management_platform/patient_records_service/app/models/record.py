
import enum

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Date,
    DateTime,
    Enum
)

from sqlalchemy.sql import func

from app.core.database import Base


class RecordType(str, enum.Enum):
    CONSULTATION = "Consultation"
    PRESCRIPTION = "Prescription"
    LAB_REPORT = "Lab Report"
    DIAGNOSIS = "Diagnosis"
    VACCINATION = "Vaccination"


class PatientRecord(Base):

    __tablename__ = "patient_records"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    patient_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    doctor_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    appointment_id = Column(
        Integer,
        nullable=True,
        index=True
    )

    record_type = Column(
        Enum(RecordType, native_enum=False),
        nullable=False
    )

    title = Column(
        String(200),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    diagnosis = Column(
        Text,
        nullable=True
    )

    prescription = Column(
        Text,
        nullable=True
    )

    record_date = Column(
        Date,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


import enum

from sqlalchemy import (
    Column,
    Integer,
    Date,
    Time,
    DateTime,
    Enum,
    Text,
    UniqueConstraint
)
from sqlalchemy.sql import func

from app.core.database import Base


class AppointmentStatus(str, enum.Enum):
    PENDING = "Pending"
    CONFIRMED = "Confirmed"
    REJECTED = "Rejected"
    CANCELLED = "Cancelled"
    COMPLETED = "Completed"


class Appointment(Base):
    __tablename__ = "appointments"

    __table_args__ = (
        UniqueConstraint(
            "doctor_id",
            "appointment_date",
            "appointment_time",
            name="uq_doctor_appointment_slot"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, nullable=False, index=True)
    doctor_id = Column(Integer, nullable=False, index=True)

    appointment_date = Column(Date, nullable=False, index=True)
    appointment_time = Column(Time, nullable=False)

    reason = Column(Text, nullable=False)

    status = Column(
        Enum(AppointmentStatus, native_enum=False),
        default=AppointmentStatus.PENDING,
        nullable=False
    )

    doctor_notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

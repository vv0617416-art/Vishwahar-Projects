from sqlalchemy import (
    Column,
    Integer,
    Boolean,
    Time,
    ForeignKey,
    UniqueConstraint
)

from app.core.database import Base


class DoctorAvailability(Base):

    __tablename__ = "doctor_availability"

    __table_args__ = (
        UniqueConstraint(
            "doctor_id",
            "day_of_week",
            "start_time",
            "end_time",
            name="uq_doctor_working_hours"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    doctor_id = Column(
        Integer,
        ForeignKey("doctor_profiles.id"),
        nullable=False,
        index=True
    )

    # Monday = 0, Sunday = 6
    day_of_week = Column(Integer, nullable=False)

    start_time = Column(Time, nullable=False)

    end_time = Column(Time, nullable=False)

    slot_duration_minutes = Column(Integer, nullable=False, default=30)

    is_available = Column(Boolean, default=True, nullable=False)
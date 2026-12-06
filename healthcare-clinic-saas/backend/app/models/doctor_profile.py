from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import ForeignKey
from sqlalchemy import Numeric

from sqlalchemy.orm import relationship

from app.db.base import Base


class DoctorProfile(Base):
    __tablename__ = "doctor_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    specialization = Column(
        String(255),
        nullable=False
    )

    experience_years = Column(
        Integer,
        nullable=False
    )

    consultation_fee = Column(
        Numeric(10, 2),
        nullable=False
    )

    user = relationship(
        "User",
        back_populates="doctor_profile"
    )

    appointments = relationship(
        "Appointment",
        back_populates="doctor"
    )
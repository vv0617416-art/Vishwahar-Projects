from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime
)

from sqlalchemy.sql import func

from app.core.database import Base


class DoctorProfile(Base):

    __tablename__ = "doctor_profiles"

    id = Column(Integer, primary_key=True, index=True)

    # Auth Service user ID. No cross-database foreign key.
    user_id = Column(Integer, unique=True, nullable=False, index=True)

    full_name = Column(String(100), nullable=False)

    specialization = Column(String(100), nullable=False, index=True)

    qualification = Column(String(150), nullable=False)

    experience_years = Column(Integer, nullable=False)

    consultation_fee = Column(Float, nullable=False)

    about = Column(Text, nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
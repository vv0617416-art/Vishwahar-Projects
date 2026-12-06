from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import ForeignKey

from app.db.base import Base


class LawyerProfile(Base):

    __tablename__ = "lawyer_profiles"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    specialization = Column(
        String(255),
        nullable=False
    )

    experience = Column(
        Integer,
        nullable=False
    )

    consultation_fee = Column(
        Integer,
        nullable=False
    )
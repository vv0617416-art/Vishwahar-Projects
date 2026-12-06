from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import DateTime
from sqlalchemy import ForeignKey

from app.db.base import Base


class Consultation(Base):

    __tablename__ = "consultations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    client_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    lawyer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    appointment_date = Column(
        DateTime,
        nullable=False
    )

    status = Column(
        String(50),
        default="pending"
    )

    payment_status = Column(
        String(50),
        default="pending"
    )
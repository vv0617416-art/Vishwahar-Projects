from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Date,
    Numeric,
)

from app.db.database import Base


class OfferLetter(Base):
    __tablename__ = "offer_letters"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    application_id = Column(
        Integer,
        ForeignKey("job_applications.id"),
        nullable=False,
        unique=True,
    )

    offer_pdf = Column(
        String(500),
        nullable=True,
    )

    salary = Column(
        Numeric(12, 2),
        nullable=False,
    )

    joining_date = Column(
        Date,
        nullable=False,
    )

    status = Column(
        String(50),
        default="Offer Sent",
        nullable=False,
    )
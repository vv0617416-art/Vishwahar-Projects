from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey
)

from sqlalchemy.orm import relationship

from app.db.database import Base


class Pharmacy(Base):
    __tablename__ = "pharmacy"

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

    medicine_name = Column(
        String(100),
        nullable=False
    )

    manufacturer = Column(
        String(100),
        nullable=False
    )

    price = Column(
        Integer,
        nullable=False
    )

    stock = Column(
        Integer,
        nullable=False
    )

    hospital = relationship("Hospital")
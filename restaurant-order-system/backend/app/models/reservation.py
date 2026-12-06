from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class RestaurantTable(Base):
    __tablename__ = "restaurant_tables"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    table_number = Column(
        Integer,
        unique=True,
        nullable=False,
        index=True,
    )

    capacity = Column(
        Integer,
        nullable=False,
    )

    is_available = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    reservations = relationship(
        "Reservation",
        back_populates="table",
        cascade="all, delete-orphan",
    )


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    table_id = Column(
        Integer,
        ForeignKey("restaurant_tables.id"),
        nullable=False,
        index=True,
    )

    reservation_date = Column(
        DateTime,
        nullable=False,
        index=True,
    )

    number_of_guests = Column(
        Integer,
        nullable=False,
    )

    status = Column(
        String(20),
        nullable=False,
        default="CONFIRMED",
        index=True,
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False,
    )

    user = relationship(
        "User",
    )

    table = relationship(
        "RestaurantTable",
        back_populates="reservations",
    )
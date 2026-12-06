
from datetime import date

from sqlalchemy import Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Machine(Base):
    __tablename__ = "machines"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    organization_id: Mapped[int] = mapped_column(
        ForeignKey("organizations.id"),
        nullable=False,
        index=True,
    )

    machine_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    machine_code: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )

    machine_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    last_maintenance_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    next_maintenance_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    # Cloudinary maintenance document URL
    maintenance_document_url: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )
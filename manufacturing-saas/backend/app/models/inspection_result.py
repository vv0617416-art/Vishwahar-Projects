from sqlalchemy import ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class InspectionResult(Base):
    __tablename__ = "inspection_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    inspection_id: Mapped[int] = mapped_column(
        ForeignKey("quality_inspections.id"),
        nullable=False,
        index=True
    )
    parameter_id: Mapped[int] = mapped_column(
        ForeignKey("quality_parameters.id"),
        nullable=False,
        index=True
    )
    actual_value: Mapped[float] = mapped_column(
        Numeric(12, 4),
        nullable=False
    )
    result: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )
    remarks: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
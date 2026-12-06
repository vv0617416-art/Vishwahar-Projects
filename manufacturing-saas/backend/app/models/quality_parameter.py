from sqlalchemy import Boolean, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class QualityParameter(Base):
    __tablename__ = "quality_parameters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False,
        index=True
    )
    parameter_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )
    minimum_value: Mapped[float] = mapped_column(
        Numeric(12, 4),
        nullable=False
    )
    maximum_value: Mapped[float] = mapped_column(
        Numeric(12, 4),
        nullable=False
    )
    unit: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    is_required: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
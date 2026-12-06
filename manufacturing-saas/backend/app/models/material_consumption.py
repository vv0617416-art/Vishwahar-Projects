from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class MaterialConsumption(Base):
    __tablename__ = "material_consumptions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    production_batch_id: Mapped[int] = mapped_column(
        ForeignKey("production_batches.id"),
        nullable=False,
        index=True
    )
    material_id: Mapped[int] = mapped_column(
        ForeignKey("raw_materials.id"),
        nullable=False,
        index=True
    )
    planned_quantity: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )
    actual_quantity: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )
    consumed_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
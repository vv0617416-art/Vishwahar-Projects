from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ProductionBatch(Base):
    __tablename__ = "production_batches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    production_order_id: Mapped[int] = mapped_column(
        ForeignKey("production_orders.id"),
        nullable=False,
        index=True
    )
    batch_number: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True,
        index=True
    )
    planned_quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )
    produced_quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )
    rejected_quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )
    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )
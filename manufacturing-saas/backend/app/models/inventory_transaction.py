from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    material_id: Mapped[int] = mapped_column(
        ForeignKey("raw_materials.id"),
        nullable=False,
        index=True
    )
    transaction_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    quantity: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )
    reference_type: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )
    reference_id: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )
    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
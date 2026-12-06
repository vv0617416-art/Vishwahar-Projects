from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ProductionStatusHistory(Base):
    __tablename__ = "production_status_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    production_order_id: Mapped[int] = mapped_column(
        ForeignKey("production_orders.id"),
        nullable=False,
        index=True
    )
    old_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    new_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    changed_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )
    remarks: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )